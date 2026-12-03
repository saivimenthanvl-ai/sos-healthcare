import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/privacy-policy",
  "Privacy Policy | SOS Healthcare",
  "How SOS Healthcare collects, uses, protects and retains personal and health-related information."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
