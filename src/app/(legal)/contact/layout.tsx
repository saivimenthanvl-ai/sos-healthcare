import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/contact",
  "Contact and Privacy Support | SOS Healthcare",
  "Contact the SOS Healthcare support and privacy desk about your account, data rights or technical issues."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
