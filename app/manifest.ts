import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DeleDev — Ayodele Miracle John",
    short_name: "DeleDev",
    description:
      "Ayodele Miracle John (DeleDev) is a software engineer building production web apps, backend APIs, fintech systems, mobile apps, and cloud infrastructure.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0e11",
    theme_color: "#0d0e11",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
