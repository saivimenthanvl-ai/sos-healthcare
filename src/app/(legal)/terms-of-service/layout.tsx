import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/terms-of-service",
  "Terms of Service | SOS Healthcare",
  "The conditions for using SOS Healthcare, including emergency, medical information and appointment terms."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
