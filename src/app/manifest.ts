import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YourFriendlyTurio — Teaching Prep Workspace",
    short_name: "Turio",
    description:
      "AI-powered, offline-ready academic and teaching preparation workspace for future educators.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFBF5",
    theme_color: "#2F7D6D",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
