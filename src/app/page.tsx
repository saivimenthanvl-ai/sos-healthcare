import { HomePageContent } from "@/components/HomePageContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/",
  "SOS Healthcare: Emergency Guidance and Hospital Finder",
  "SOS Healthcare: Location-aware emergency guidance, emergency contact alerts, nearby hospital discovery, and private appointment planning."
);

export default function HomePage() {
  return <HomePageContent />;
}
