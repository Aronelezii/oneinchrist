import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "One in Christ",
    short_name: "One in Christ",
    description: "One Gospel. One Community. One Mission.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9FC",
    theme_color: "#172B4D",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
