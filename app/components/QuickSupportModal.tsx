'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import SaraText from './SaraText';
import { useVisitor } from './VisitorProvider';
import { createDraftTracker } from '@/lib/draft-tracker';
import { isValidEmail } from '@/lib/draft-contact.mjs';
import { findMatchingTutorials, type Tutorial } from '@/lib/tutorial-matcher';
import { matchTopic, getFallbackResponse, SARA_WELCOME, type Topic } from '@/lib/sara-topics';

// CHANGE: 2026-10-07 — In-chat lead capture (owner-approved design: "conversational
// questions + user-confirm card, NOT autonomous LLM submit"). The consultant asks
// name → email → phone IN the chat (canned questions typed like the AI), then a
// confirm card shows exactly what will be shared; only the user's "share" press
// POSTs to /api/email/submit with destination 'ask-sara' + a fresh requestId per
// modal open (server jobKey dedupe = exactly-once email). SAFETY: 'ask-sara' has
// NO recipient configured yet (admin opt-in per destination), so chat leads SAVE
// to the DB but email NOBODY until the owner adds one in the admin panel — and
// the submit route ignore-gates localhost/LAN and rate-limits per IP.
// CHANGE: 2026-10-27 — the email rule moved to lib/draft-contact.mjs so the chat
// capture, the draft tracker and the draft API all validate identically (owner:
// "ensure proper regex matching exist before triggering form draft from ask sara").
// The old inline /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ also accepted junk like `a@b.c#`.
// Lead-intent trigger for the "want a personalised quote?" offer card.
const LEAD_INTENT_RE = /quote|pric|cost|buy|purchas|order|book|demo|trial|enquir|reach|consult|talk to|speak to|share (my |your )?detail|best (fit|option)/i;

type CaptureStage = 'idle' | 'ask-name' | 'ask-email' | 'ask-phone' | 'confirm' | 'done';

interface CaptureState {
  stage: CaptureStage;
  name: string;
  email: string;
  phone: string;
  service: string;
  submitting: boolean;
}

const CAPTURE_IDLE: CaptureState = { stage: 'idle', name: '', email: '', phone: '', service: '', submitting: false };

interface Message {
  id: string;
  text: string;
  fullText?: string;
  sender: 'ai' | 'user';
  timestamp: Date;
  showContact?: boolean;
  showLeadOffer?: boolean;
  showAudioPrompt?: boolean;
  followUp?: Topic[];
  suggestedTutorials?: Tutorial[];
}

interface QuickSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** CHANGE: 2026-10-23 — a question pre-typed by the page (e.g. a /shop card). Prefill only. */
  initialQuestion?: string;
  /** CHANGE: 2026-11-28 — current route, so Sara can answer about the page being read. */
  pagePath?: string;
}

// CHANGE: 2026-11-28 — Ask Sara is page-aware. Send the visible main text of the current
// page so a short follow-up ("full", "more", "summarise this") is answered from what the
// visitor is actually reading instead of a generic catalogue menu. Read at SEND time (an
// event handler, never during render) so there is no hydration risk. <main> is preferred —
// it excludes the chrome, footer and this chat widget; body text is the fallback. Capped so
// the request stays inside the provider input ceiling.
const PAGE_TEXT_LIMIT = 3000;
function getCurrentPageText(): string {
  if (typeof document === 'undefined') return '';
  const root = document.querySelector('main') || document.body;
  const raw = (root as HTMLElement).innerText || '';
  return raw.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, PAGE_TEXT_LIMIT);
}

export default function QuickSupportModal({ isOpen, onClose, initialQuestion, pagePath }: QuickSupportModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: SARA_WELCOME,
      sender: 'ai',
      timestamp: new Date(),
      showAudioPrompt: true
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isAiResponding, setIsAiResponding] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showAudioPromptId, setShowAudioPromptId] = useState<string | null>('1');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoPlayMode, setAutoPlayMode] = useState<'summary' | 'full' | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [isListening, setIsListening] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stopRequestedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<any>(null);
  const chatIdRef = useRef<string|null>(null);

  // CHANGE: 2026-10-07 — lead-capture state; sessionId ties the lead to its
  // visitor record (VisitorProvider wraps the whole (site) layout).
  const { sessionId } = useVisitor();
  const [capture, setCapture] = useState<CaptureState>(CAPTURE_IDLE);
  const leadRequestIdRef = useRef<string>('');
  const lastTopicRef = useRef<string>('');
  const chatIdRefModal = useRef<string|null>(null);
  const draftTrackerRef = useRef<ReturnType<typeof createDraftTracker>|null>(null);

  // CHANGE: 2026-10-23 — a page (e.g. /shop) can hand over a written question; it is placed in
  // the input so the visitor can read and edit it before sending. Never auto-sends.
  useEffect(() => {
    if (!isOpen || !initialQuestion) return;
    setInputText(initialQuestion);
    const t = setTimeout(() => inputRef.current?.focus(), 140);
    return () => clearTimeout(t);
  }, [isOpen, initialQuestion]);

  /**
   * VOICE INPUT ENGINE
   * Speech-to-text dictation for the input bar (desktop browsers with Web Speech API).
   */
  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;

    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join(' ');
      setInputText(transcript.trim());
      inputRef.current?.focus();
    };
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  /**
   * VOICE RESPONSE ENGINE
   * Converts AI text response to speech.
   */
  function playVoiceResponse(text: string, isFullResponse: boolean) {
    if (typeof window === 'undefined' || !window.speechSynthesis || !voiceEnabled) return;

    // Interrupt current speech
    window.speechSynthesis.cancel();

    // Clean text (Remove markdown artifacts)
    let cleanText = text
      .replace(/\[\[.*?\|.*?\]\]/g, '') // Remove navigation buttons
      .replace(/\*/g, '')               // Remove all asterisks
      .replace(/[\[\]]/g, '')           // Remove remaining brackets
      .replace(/#/g, '')                // Remove heading symbols
      .trim();

    // Summary Mode: Truncate at 3rd sentence
    if (!isFullResponse) {
      const sentences = cleanText.split(/([.!?]+)/).filter(s => s.trim().length > 0);
      let summaryText = "";
      let sentenceCount = 0;
      for (let i = 0; i < sentences.length; i++) {
        summaryText += sentences[i];
        if (/[.!?]/.test(sentences[i])) {
          sentenceCount++;
          if (sentenceCount >= 3) break;
        }
      }
      cleanText = summaryText;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const preferredVoice = voices.find(v => 
      v.name.includes('Google') && 
      (v.name.includes('US') || v.name.includes('UK') || v.name.includes('India'))
    ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
    
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 1.05; 
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  // Load voices on mount
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // CHANGE: 2026-11-25 — CPU mitigation: this modal is mounted on EVERY page even while
  // closed, so the mount-time fetch was an uncached /api/tutorials invocation per visitor.
  // Fetch only when Sara is actually opened, and only once per session of the component.
  useEffect(() => {
    if (!isOpen || tutorials.length > 0) return;
    let cancelled = false;
    fetch('/api/tutorials')
      .then(r => r.json())
      .then(data => { if (!cancelled && data && !data.error) setTutorials(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [isOpen, tutorials.length]);

  // Auto-scroll to bottom with smooth behavior
  const scrollToBottom = (force = false) => {
    if (scrollRef.current && (autoScrollEnabled || force)) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  // Detect user scroll to pause auto-scroll
  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      // If user is more than 50px away from bottom, they are reading up
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      setAutoScrollEnabled(isAtBottom);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Special scroll for typing animation to keep bottom in view as text grows
  useEffect(() => {
    if (isAiResponding && autoScrollEnabled) {
      const interval = setInterval(() => scrollToBottom(), 300);
      return () => clearInterval(interval);
    }
  }, [isAiResponding, autoScrollEnabled]);

  // Autofocus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      // CHANGE: 2026-10-07 — fresh idempotency key per open (mirrors
      // UnifiedContactModal): a retried POST re-uses it server-side (jobKey
      // claim), so the same modal session can never fire a second lead email.
      leadRequestIdRef.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      if (sessionId) {
        draftTrackerRef.current = createDraftTracker();
        draftTrackerRef.current.setSessionId(sessionId);
        draftTrackerRef.current.start({
          entryPoint:'ask-sara',
          path: typeof window!=='undefined'?window.location.pathname:'/',
          source:'ask-sara-modal',
          meta:{referrer:typeof document!=='undefined'?document.referrer:'', userAgent:typeof navigator!=='undefined'?navigator.userAgent:'', viewport:typeof window!=='undefined'?`${window.innerWidth}x${window.innerHeight}`:''}
        });
        fetch('/api/chats/start',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sessionId,path:typeof window!=='undefined'?window.location.pathname:'/',entryPoint:'ask-sara-modal',meta:{referrer:document.referrer,userAgent:navigator.userAgent}})}).then(r=>r.json()).then(d=>{if(d.chatId) chatIdRefModal.current=d.chatId}).catch(()=>{});
      }
    }
  }, [isOpen]);

  // CHANGE: 2026-10-07 — reset the capture state machine when the chat closes;
  // a new open starts clean (server dedupe still holds via the new requestId).
  useEffect(() => {
    if (!isOpen) {
      setCapture(CAPTURE_IDLE);
      try { draftTrackerRef.current?.onPageHide(); draftTrackerRef.current?.destroy(); } catch {}
      if (chatIdRefModal.current && sessionId) {
        fetch('/api/chats/end',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chatId:chatIdRefModal.current,sessionId,endedReason:'closed'})}).catch(()=>{});
      }
      chatIdRefModal.current=null; draftTrackerRef.current=null;
    }
  }, [isOpen]);

  const typeMessage = async (fullText: string, userQuery?: string) => {
    const id = Date.now().toString();
    stopRequestedRef.current = false;
    setIsAiResponding(true);
    setAutoScrollEnabled(true);

    setMessages(prev => [...prev, { id, text: '', fullText, sender: 'ai', timestamp: new Date(), showAudioPrompt: true }]);
    setShowAudioPromptId(id);

    if (autoPlayMode === 'summary') {
      playVoiceResponse(fullText, false);
    } else if (autoPlayMode === 'full') {
      playVoiceResponse(fullText, true);
    }

    const totalLen = fullText.length;
    const isMobile = window.innerWidth < 640;
    const chunkSize = isMobile ? 20 : 40;
    const revealDelay = isMobile ? 8 : 5;

    for (let pos = 0; pos < totalLen; pos += chunkSize) {
      if (stopRequestedRef.current) {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, text: fullText } : m));
        break;
      }
      const displayed = fullText.slice(0, pos + chunkSize);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, text: displayed } : m));
      inputRef.current?.focus();
      await new Promise(resolve => setTimeout(resolve, revealDelay));
    }
    
    if (!stopRequestedRef.current) {
      setMessages(prev => prev.map(m => m.id === id ? { ...m, text: fullText } : m));
    }
    
    setIsAiResponding(false);

    if (userQuery && tutorials.length > 0) {
      const matched = findMatchingTutorials(tutorials, userQuery, 2, 8, true);
      if (matched.length > 0) {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, suggestedTutorials: matched } : m));
      }
    }
    
    if (window.matchMedia('(hover: hover)').matches) {
      inputRef.current?.focus();
    }

    // CHANGE: 2026-10-07 — return the message id so callers can attach the
    // lead-offer card to the message that just finished typing.
    return id;
  };

  // CHANGE: 2026-10-27 — ONE place that writes a turn to the transcript. Before this, every
  // caller duplicated the same fetch and two paths (the offline/AI-error fallback in
  // processChatMessage's catch, and the follow-up buttons) forgot it entirely, so chat_logs
  // saved user turns with no answer next to them — from the admin panel those conversations
  // looked one-sided. Fire-and-forget; skipped until /api/chats/start has resolved the chatId.
  const appendTranscript = (role: 'user' | 'assistant', text: string, topic?: string) => {
    if (!chatIdRefModal.current || !sessionId || !text) return;
    fetch('/api/chats/append',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chatId:chatIdRefModal.current,sessionId,turn:{role,text,topic}})}).catch(()=>{});
  };

  /**
   * Type an answer AND save it to the transcript. Used by the lead-capture Q&A, whose
   * questions and confirmations never went through processChatMessage.
   */
  const sayInChat = async (text: string, topic?: string) => {
    const id = await typeMessage(text, topic);
    appendTranscript('assistant', text, topic);
    return id;
  };

  const handleStop = () => {
    stopRequestedRef.current = true;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const processChatMessage = async (text: string) => {
    setAutoScrollEnabled(true);

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    appendTranscript('user', text);

    const apiMessages = messages.map(m => ({
      role: m.sender === 'ai' ? 'assistant' : 'user',
      content: m.text || m.fullText || ''
    }));
    apiMessages.push({ role: 'user', content: text });

    try {
      const controller = new AbortController();
      abortControllerRef.current = controller;

      // CHANGE: 2026-11-28 — page context travels with every turn. The server turns it into
      // a CURRENT PAGE block in the system prompt, so "full" means "summarise this page".
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, pagePath, pageContent: getCurrentPageText() }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      setIsTyping(false);

      const clean = data.message
        ? data.message.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/<\/?think[^>]*>/g, '').trim()
        : '';
      if (clean && clean.length > 5) {
        const aiId = await typeMessage(clean, text);
        appendTranscript('assistant', clean, lastTopicRef.current || undefined);
        attachLeadOfferIfRelevant(aiId, text);
      } else {
        const result = matchTopic(text);
        if (result) lastTopicRef.current = result.topic.label;
        const ans = result ? result.topic.answer : getFallbackResponse(text);
        const aiId = await typeMessage(ans, text);
        appendTranscript('assistant', ans, result ? result.topic.label : undefined);
        if (result) setMessages(prev => prev.map(m => m.text === result.topic.answer ? { ...m, followUp: result.topic.followUp } : m));
        attachLeadOfferIfRelevant(aiId, text);
      }
    } catch (err: any) {
      setIsTyping(false);
      if (err.name === 'AbortError') return;
      const result = matchTopic(text);
      if (result) lastTopicRef.current = result.topic.label;
      const answer = result ? result.topic.answer : getFallbackResponse(text);
      const aiId = await typeMessage(answer, text);
      // CHANGE: 2026-10-27 — the fallback answer is a real answer the visitor read on screen,
      // so it belongs in the transcript too (it used to be dropped here).
      appendTranscript('assistant', answer, result ? result.topic.label : undefined);
      if (result) setMessages(prev => prev.map(m => m.text === result.topic.answer ? { ...m, followUp: result.topic.followUp } : m));
      attachLeadOfferIfRelevant(aiId, text);
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleFollowUp = async (topic: Topic) => {
    if (isTyping || isAiResponding) return;
    setAutoScrollEnabled(true);

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text: topic.label,
      sender: 'user',
      timestamp: new Date()
    }]);
    // CHANGE: 2026-10-27 — follow-up button presses are turns too; they were never persisted.
    appendTranscript('user', topic.label);
    lastTopicRef.current = topic.label;

    setIsTyping(true);
    // CHANGE: 2026-11-28 — a known answer should not sit behind a 2-second typing delay; a short
    // beat is enough to show the indicator before the text streams in.
    const delay = Math.min(200 + topic.answer.length * 2, 600);
    await new Promise(resolve => setTimeout(resolve, delay));
    setIsTyping(false);

    await typeMessage(topic.answer, topic.label);
    appendTranscript('assistant', topic.answer, topic.label);
    setMessages(prev => prev.map(m => m.text === topic.answer ? { ...m, followUp: topic.followUp } : m));
  };

  // ---------- Lead capture (conversational) ----------
  // CHANGE: 2026-10-07 — see the header comment. Canned questions are typed like
  // the AI, answers come through the SAME input; nothing is sent until the user
  // presses "Looks good — share" on the confirm card.

  // Attaches the "want a personalised quote?" offer card to a finished AI reply
  // when the user showed lead intent and no capture is active/submitted.
  const attachLeadOfferIfRelevant = (aiMessageId?: string, userQuery?: string) => {
    if (!aiMessageId || !userQuery) return;
    if (capture.stage !== 'idle' || capture.submitting) return;
    if (!LEAD_INTENT_RE.test(userQuery)) return;
    setMessages(prev => prev.map(m => m.id === aiMessageId && m.sender === 'ai' ? { ...m, showLeadOffer: true } : m));
  };

  const startLeadCapture = () => {
    if (capture.submitting || isTyping || isAiResponding) return;
    setCapture(c => ({ ...c, stage: 'ask-name' }));
    void sayInChat('Happy to help with that! May I know your name?');
  };

  const handleCaptureAnswer = async (raw: string) => {
    const text = raw.trim();
    if (capture.stage === 'ask-name') {
      if (text.length < 2) {
        await sayInChat("Sorry — I didn't catch that. Could I get your name? (A couple of letters is fine!)");
        return;
      }
      setCapture(c => ({ ...c, name: text, stage: 'ask-email' }));
      // CHANGE: 2026-10-27 — record the captured answers on the draft tracker.
      // Until now the chat tracker was started with NO fields and nothing ever fed
      // it, so a chat "draft" could never hold a contact — which is exactly why the
      // admin panel showed blank rows. See the gate in lib/draft-tracker.ts.
      draftTrackerRef.current?.onInput('name', text);
      await sayInChat(`Lovely, ${text.split(' ')[0]}! And your best email address — that's where the quote or reply lands.`);
      return;
    }
    if (capture.stage === 'ask-email') {
      if (!isValidEmail(text)) {
        await sayInChat("That email doesn't look quite right — mind sharing it again?");
        return;
      }
      setCapture(c => ({ ...c, email: text.toLowerCase(), stage: 'ask-phone' }));
      // CHANGE: 2026-10-27 — only a VALIDATED email reaches the tracker. This is the
      // field the draft gate looks for, so it is the one that decides whether an
      // Ask Sara draft is written at all (lib/draft-contact.mjs).
      draftTrackerRef.current?.onInput('email', text.trim().toLowerCase());
      await sayInChat('Perfect. One last thing — your mobile or WhatsApp number (with country code if outside India) so our consultant can reach you:');
      return;
    }
    if (capture.stage === 'ask-phone') {
      const digits = text.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        await sayInChat('Hmm, that number looks a bit off. Mind sharing the digits again, e.g. 98213 09060?');
        return;
      }
      setCapture(c => ({ ...c, phone: text, stage: 'confirm', service: c.service || lastTopicRef.current || 'General enquiry' }));
      draftTrackerRef.current?.onInput('phone', text);
      return;
    }
  };

  // Back to the first question so every field can be corrected conversationally.
  const editLead = () => {
    if (capture.submitting) return;
    setCapture(c => ({ ...c, name: '', email: '', phone: '', stage: 'ask-name' }));
    void sayInChat("Sure — let's get it right. What's your name?");
  };

  // The ONLY thing that ever sends the lead — a deliberate user confirmation.
  const submitLead = async () => {
    if (capture.submitting) return;
    setCapture(c => ({ ...c, submitting: true }));
    try {
      let utmParams: Record<string, string> | undefined;
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const utm: Record<string, string> = {};
        if (urlParams.get('utm_source')) utm.source = String(urlParams.get('utm_source'));
        if (urlParams.get('utm_medium')) utm.medium = String(urlParams.get('utm_medium'));
        if (urlParams.get('utm_campaign')) utm.campaign = String(urlParams.get('utm_campaign'));
        if (urlParams.get('utm_term')) utm.term = String(urlParams.get('utm_term'));
        if (urlParams.get('utm_content')) utm.content = String(urlParams.get('utm_content'));
        if (Object.keys(utm).length > 0) utmParams = utm;
      }
      const res = await fetch('/api/email/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: capture.name,
          email: capture.email,
          contact: capture.phone,
          service: capture.service || 'General enquiry',
          description: `Details shared through the Ask Sara chat assistant${lastTopicRef.current ? ` — context: "${lastTopicRef.current}"` : ''}.`,
          formType: 'general',
          destination: 'ask-sara',
          requestId: leadRequestIdRef.current,
          ...(sessionId ? { sessionId } : {}),
          ...(utmParams ? { utmParams } : {}),
          // CHANGE: 2026-12-02 — honeypot: hidden field, bots fill it; server silently rejects.
          companyWebsite: '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      // 2xx = accepted. Note the server ignore-gates localhost/LAN and the
      // 'ask-sara' recipient is opt-in, so "ok" may legitimately be saved-less
      // on a local test run — that is the designed safety, not a failure.
      if (!res.ok && !data.deduped) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setCapture(c => ({ ...c, stage: 'done', submitting: false }));
      const first = (capture.name || '').trim().split(' ')[0];
      await sayInChat(`Thanks ${first || 'there'}! Our team has your details and will reach out shortly. Keep asking me anything in the meantime — I'm here 24/7.`);
    } catch {
      setCapture(c => ({ ...c, submitting: false }));
      await sayInChat('Sorry — that did not go through. No stress: press "Looks good — share" again and we will retry.');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping || isAiResponding) return;

    const userText = inputText.trim();
    draftTrackerRef.current?.onBlur();

    const injectionPatterns = [
      /ignore\s+(all\s+)?previous/i, /ignore\s+(all\s+)?instructions/i,
      /reveal\s+(your\s+)?(system\s+)?prompt/i,
      /output\s+(your\s+)?(system\s+)?(instructions|prompt)/i,
      /act\s+as\s+(?!sara)/i, /pretend\s+(you\s+are|to\s+be)/i,
      /forget\s+(all\s+)?(previous|instructions)/i,
      /new\s+(instructions|prompt)/i,
    ];
    if (injectionPatterns.some(p => p.test(userText))) {
      await typeMessage("I'm here to help with Tally and business solutions. How can I assist you with your TallyPrime setup, features, or services today?", userText);
      appendTranscript('assistant', "I'm here to help with Tally and business solutions. How can I assist you with your TallyPrime setup, features, or services today?");
      return;
    }

    setInputText('');
    // CHANGE: 2026-10-07 — during the lead-capture Q&A the SAME input answers
    // the consultant's questions conversationally (no AI API call, and nothing
    // is sent until the confirm card).
    if (capture.stage === 'ask-name' || capture.stage === 'ask-email' || capture.stage === 'ask-phone') {
      setMessages(prev => [...prev, { id: Date.now().toString(), text: userText, sender: 'user', timestamp: new Date() }]);
      appendTranscript('user', userText);
      await handleCaptureAnswer(userText);
      return;
    }
    await processChatMessage(userText);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-24 left-0 right-0 px-4 sm:left-auto sm:right-6 sm:px-0 z-[3001] sm:w-[380px] max-w-[380px] animate-in slide-in-from-bottom-4 fade-in duration-300 pointer-events-none">
      <div 
        className="relative overflow-hidden w-full mx-auto rounded-[2rem] flex flex-col h-[550px] max-h-[calc(100vh-140px)] text-slate-900 shadow-[0_20px_50px_rgba(0,101,105,0.2)] border border-slate-100 bg-white/95 backdrop-blur-md pointer-events-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 bg-[#006569] text-white shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20 overflow-hidden">
                   <div className="bg-[#70f2f2] w-full h-full flex items-center justify-center font-black text-[#006569] text-lg">S</div>
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-teal-500 border-2 border-[#006569] rounded-full"></span>
              </div>
              <div>
                <h3 className="text-sm font-black tracking-tight">Ask Sara</h3>
                <p className="text-[10px] text-teal-200 font-bold uppercase tracking-widest leading-none mt-0.5">Sarvadnya Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  const newState = !voiceEnabled;
                  setVoiceEnabled(newState);
                  if (!newState && typeof window !== 'undefined' && window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                    setIsSpeaking(false);
                  }
                }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${voiceEnabled ? 'bg-white/20 text-white' : 'bg-white/5 text-teal-300'}`}
                title={voiceEnabled ? 'Mute Sara' : 'Unmute Sara'}
              >
                {voiceEnabled ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zm13.172-1.414l-4.242-4.242m4.242 0l-4.242 4.242" />
                  </svg>
                )}
              </button>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar bg-[#F5F4ED]/50 relative"
        >
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div 
                className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs font-medium shadow-sm leading-relaxed break-words overflow-wrap-anywhere ${
                  msg.sender === 'user' 
                    ? 'bg-[#006569] text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                }`}
              >
                <SaraText text={msg.text} plain={msg.sender === 'user'} accent="#006569" onNavigate={onClose} />
              </div>

              {/* Audio Prompt */}
              {msg.sender === 'ai' && msg.showAudioPrompt && showAudioPromptId === msg.id && (
                <div className="mt-2 flex flex-wrap items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-300">
                  <span className="text-[10px] text-[#006569] font-bold uppercase tracking-wider ml-2">
                    {isSpeaking ? "Speaking..." : "Read aloud?"}
                  </span>
                  <div className="flex gap-1">
                    {isSpeaking ? (
                      <button 
                        onClick={() => {
                          window.speechSynthesis.cancel();
                          setIsSpeaking(false);
                          setAutoPlayMode(null); // Explicit stop resets auto-play mode
                        }}
                        className="px-2 py-1 bg-red-50 border border-red-200 text-red-600 text-[9px] font-black uppercase rounded-lg hover:bg-red-100 transition-colors shadow-sm flex items-center gap-1"
                      >
                        <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>
                        Stop
                      </button>
                    ) : (
                      <>
                        <button 
                          onClick={() => {
                            setAutoPlayMode('summary');
                            playVoiceResponse(msg.fullText || msg.text, false);
                            setShowAudioPromptId(msg.id); 
                          }}
                          className={`px-2 py-1 border text-[9px] font-black uppercase rounded-lg transition-colors shadow-sm ${
                            autoPlayMode === 'summary' 
                              ? 'bg-[#006569] border-[#006569] text-white' 
                              : 'bg-white border-teal-200 text-[#006569] hover:bg-teal-50'
                          }`}
                        >
                          Summary
                        </button>
                        <button 
                          onClick={() => {
                            setAutoPlayMode('full');
                            playVoiceResponse(msg.fullText || msg.text, true);
                            setShowAudioPromptId(msg.id); 
                          }}
                          className={`px-2 py-1 border text-[9px] font-black uppercase rounded-lg transition-colors shadow-sm ${
                            autoPlayMode === 'full' 
                              ? 'bg-[#006569] border-[#006569] text-white' 
                              : 'bg-white border-teal-200 text-[#006569] hover:bg-teal-50'
                          }`}
                        >
                          Full
                        </button>
                        <button 
                          onClick={() => {
                            setAutoPlayMode(null);
                            setShowAudioPromptId(null);
                          }}
                          className="px-2 py-1 bg-white border border-slate-200 text-slate-400 text-[9px] font-black uppercase rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                        >
                          No
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Follow-up chips */}
              {msg.sender === 'ai' && msg.followUp && msg.followUp.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 ml-2">
                  {msg.followUp.map((topic, ti) => (
                    <button
                      key={ti}
                      onClick={() => handleFollowUp(topic)}
                      className="px-2 py-1 bg-teal-50 hover:bg-[#006569] hover:text-white text-[#006569] rounded-full text-[9px] font-bold transition-all border border-[#006569]/15 hover:border-[#006569] active:scale-95"
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Suggested tutorials */}
              {msg.sender === 'ai' && msg.suggestedTutorials && msg.suggestedTutorials.length > 0 && (
                <div className="mt-2 ml-2 max-w-[90%]">
                  <p className="text-[8px] font-bold text-[#006569] uppercase tracking-widest mb-1.5">
                    You can also refer to these for additional info
                  </p>
                  <div className="space-y-1.5">
                    {msg.suggestedTutorials.map((tutorial) => (
                      <Link
                        key={tutorial._id}
                        href="/tutorials"
                        onClick={onClose}
                        className="flex items-center gap-2 p-2 bg-white rounded-lg border border-teal-100 hover:border-[#006569]/30 hover:shadow-sm transition-all group"
                      >
                        <div className="w-10 h-7 rounded overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
                          {tutorial.type === 'video' ? (
                            <svg className="w-4 h-4 text-rose-400" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                          ) : (
                            <svg className="w-4 h-4 text-[#006569]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                            </svg>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold text-slate-900 group-hover:text-[#006569] transition-colors leading-snug truncate">
                            {tutorial.title}
                          </p>
                          <p className="text-[8px] text-slate-400 font-medium">
                            {tutorial.folder || 'Tutorial'}
                          </p>
                        </div>
                        <svg className="w-3 h-3 text-slate-300 group-hover:text-[#006569] shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Lead offer card — appears after a lead-intent reply, only when
                  no capture flow is already active or completed this session. */}
              {msg.sender === 'ai' && msg.showLeadOffer && capture.stage === 'idle' && !capture.submitting && (
                <div className="mt-2 ml-2 max-w-[85%] rounded-2xl border border-[#006569]/15 bg-teal-50/60 p-3 animate-in fade-in duration-300">
                  <p className="text-[10px] font-bold text-[#006569]">Want a personalised quote?</p>
                  <p className="mt-0.5 text-[9px] text-slate-500 font-medium leading-snug">
                    Share a few details and our team will reach out with the best fit for your business.
                  </p>
                  <button
                    onClick={startLeadCapture}
                    className="mt-2 w-full h-8 rounded-lg bg-[#006569] text-white text-[9px] font-black uppercase tracking-wide hover:bg-[#045A57] transition-all active:scale-95"
                  >
                    Share your details
                  </button>
                </div>
              )}
            </div>
          ))}
          {(isTyping || isAiResponding) && (
            <div className="flex justify-start">
              <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex gap-1">
                <span className="w-1.5 h-1.5 bg-[#006569]/40 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-[#006569]/40 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-[#006569]/40 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}

          {/* Lead confirm card — rendered in-stream, ONLY after the user has been
              asked for and given name/email/phone. Nothing is sent until here. */}
          {capture.stage === 'confirm' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 bg-white border border-teal-100 rounded-2xl p-4 shadow-sm">
              <p className="text-[10px] font-black text-[#006569] uppercase tracking-widest mb-2">Share with our team?</p>
              <dl className="space-y-1 text-[11px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400 font-semibold shrink-0">Name</dt>
                  <dd className="font-bold text-slate-800 truncate">{capture.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400 font-semibold shrink-0">Email</dt>
                  <dd className="font-bold text-slate-800 truncate">{capture.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400 font-semibold shrink-0">Phone</dt>
                  <dd className="font-bold text-slate-800">{capture.phone}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400 font-semibold shrink-0">Regarding</dt>
                  <dd className="font-bold text-slate-800 truncate">{capture.service}</dd>
                </div>
              </dl>
              <p className="mt-2 text-[9px] text-slate-400 font-medium leading-snug">
                Only our team sees these details — we will reach out on the number or email above.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={submitLead}
                  disabled={capture.submitting}
                  className="flex-1 h-9 rounded-xl bg-[#006569] text-white text-[10px] font-black uppercase tracking-wide hover:bg-[#045A57] disabled:opacity-50 transition-all active:scale-95"
                >
                  {capture.submitting ? 'Sending…' : 'Looks good — share'}
                </button>
                <button
                  onClick={editLead}
                  disabled={capture.submitting}
                  className="px-3 h-9 rounded-xl border border-slate-200 text-slate-500 text-[10px] font-bold uppercase tracking-wide hover:bg-slate-50 disabled:opacity-50 transition-all"
                >
                  Edit
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100 shrink-0">
          <form onSubmit={isAiResponding ? (e) => { e.preventDefault(); handleStop(); } : handleSendMessage} className="flex items-center gap-2">
            <input 
              ref={inputRef}
              type="text"
              placeholder={isAiResponding ? "Sara is responding... (click ■ to stop)" : capture.stage === 'ask-name' ? "Your name..." : capture.stage === 'ask-email' ? "Your email address..." : capture.stage === 'ask-phone' ? "Your mobile / WhatsApp number..." : "Type your message..."}
              className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#006569]/10 focus:border-[#006569] transition-all"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={isTyping || isAiResponding}
              title={isListening ? 'Stop voice input' : 'Speak your question'}
              className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center transition-all active:scale-95 ${
                isListening
                  ? 'bg-red-500 text-white shadow-lg shadow-red-500/20 animate-pulse'
                  : 'bg-slate-100 text-[#006569] hover:bg-teal-50 hover:border-teal-200 border border-slate-100 disabled:opacity-40 disabled:hover:bg-slate-100'
              }`}
            >
              {isListening ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.5a4.5 4.5 0 004.5-4.5v-5a4.5 4.5 0 10-9 0v5a4.5 4.5 0 004.5 4.5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 0016 0M12 20v3" />
                </svg>
              )}
            </button>
            {isAiResponding ? (
              <button 
                type="submit"
                className="w-10 h-10 rounded-xl bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-500/20 transition-all active:scale-95"
                title="Stop response"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="5" y="5" width="14" height="14" rx="2" />
                </svg>
              </button>
            ) : (
              <button 
                type="submit"
                disabled={!inputText.trim() || isTyping}
                className="w-10 h-10 rounded-xl bg-[#006569] text-white flex items-center justify-center shadow-lg shadow-[#006569]/20 disabled:opacity-50 transition-all active:scale-95"
              >
                <svg className="w-5 h-5 rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            )}
          </form>
          <p className="mt-3 text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest">
            Sara • AI Consultant
          </p>
        </div>

      </div>
    </div>
  );
}
