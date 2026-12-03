import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/hospitals",
  "Find Nearby Hospitals | SOS Healthcare",
  "Share your location to find nearby hospitals, view contact details and get directions with SOS Healthcare."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
