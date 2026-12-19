import { seoMetadata } from "@/lib/seo";

// CHANGE: 2026-12-01 — new download + setup destination for Tally on Mobile. Metadata makes
// no pricing, rating or user-count claim (the vendor site's "150K businesses", "No.1 rated"
// and plan prices were deliberately NOT carried over).
export const metadata = seoMetadata({
  title: "Download Tally on Mobile",
  description:
    "7-day free trial: install Tally on Mobile and view live Tally data plus send payment reminders from your phone.",
  path: "/services/mobile-app-biz/download",
  keywords: [
    "tally mobile app free trial",
    "download tally mobile app",
    "tally on mobile download",
    "tally mobile app setup",
    "tally connector download",
    "tally app for android",
    "tally app for iphone",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
