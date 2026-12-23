import type { MetadataRoute } from "next";
import { store } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: store.name, short_name: store.name, description: store.tagline, start_url: "/", display: "standalone",
        background_color: "#ffffff", theme_color: "#36124a",
        icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    };
}
