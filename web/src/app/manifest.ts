import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WhatsApp Wrapped 2026 — OurChatStory",
    short_name: "WhatsApp Wrapped",
    description:
      "Unwrap your 2026 WhatsApp chat history into 13 shareable story cards. 100% private, open-source, zero database.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#06060a",
    theme_color: "#06060a",
    categories: ["social", "lifestyle", "utilities"],
    share_target: {
      action: "/share",
      method: "POST",
      enctype: "multipart/form-data",
      params: {
        files: [
          {
            name: "file",
            accept: [".txt", ".zip", "text/plain", "application/zip"],
          },
        ],
      },
    },
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/favicon.ico",
        sizes: "48x48 32x32 16x16",
        type: "image/x-icon",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/logo192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
