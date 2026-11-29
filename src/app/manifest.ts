import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "com.pullthru.za",
    name: "PullThru.co.za — SA WhatsApp Event RSVP & Kitty",
    short_name: "PullThru",
    description:
      "Drop a 15-second link in your WhatsApp group for 5-a-Side Soccer, Padel, Spitbraais, Baby Showers, or Run Clubs. Direct PayShap & Capitec PayMe clearing with R0 guest fees.",
    start_url: "/?source=play_twa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAF8F5",
    theme_color: "#007749",
    categories: ["finance", "social", "lifestyle", "sports"],
    lang: "en-ZA",
    dir: "ltr",
    prefer_related_applications: false,
    related_applications: [
      {
        platform: "play",
        id: "com.pullthru.za",
        url: "https://play.google.com/store/apps/details?id=com.pullthru.za",
      },
    ],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Create Event Link (15s)",
        short_name: "New Link",
        description: "Create a new WhatsApp Event or Kitty link in 15 seconds",
        url: "/create",
      },
      {
        name: "Explore Live Kitties",
        short_name: "Live Events",
        description: "View live South African event kitties",
        url: "/#live-events",
      },
    ],
  };
}
