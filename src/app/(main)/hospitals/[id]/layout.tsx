import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  return pageMetadata(
    `/hospitals/${encodeURIComponent(id)}`,
    "Hospital Details | SOS Healthcare",
    "Hospital contact details and directions on SOS Healthcare."
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
