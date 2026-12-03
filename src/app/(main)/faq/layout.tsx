import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/faq",
  "Emergency, Hospital and Privacy FAQ | SOS Healthcare",
  "Answers about emergency calls, SOS alerts, hospital discovery, appointment requests, privacy and wearable devices on SOS Healthcare."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
