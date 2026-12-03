import type { Metadata } from "next";

export const BASE_URL = "https://sos-healthcare.vercel.app";

/**
 * Metadata for one public page. Next.js replaces (does not deep-merge) the
 * openGraph and twitter objects, so every field is repeated here.
 */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const images = ["/opengraph-image"];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "SOS Healthcare",
      url: path,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
