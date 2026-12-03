import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings | SOS Healthcare",
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
