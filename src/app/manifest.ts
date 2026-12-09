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
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
