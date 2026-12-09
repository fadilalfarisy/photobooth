import type { MetadataRoute } from "next";

// Bila dipasang sebagai aplikasi (Install app), browser membukanya layar penuh tanpa bilah alamat.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Photobooth",
    short_name: "Photobooth",
    description: "Prototipe photobooth self-service",
    start_url: "/",
    display: "fullscreen",
    orientation: "any",
    background_color: "#30050E",
    theme_color: "#30050E",
    icons: [
      { src: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
