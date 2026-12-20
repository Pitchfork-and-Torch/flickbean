import type { ReactNode } from "react";
import { Outlet, createRootRoute, HeadContent, Scripts, rootRouteId } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../site";
import { APP_VERSION } from "../version";

const OG_IMAGE = `${SITE_URL}og.jpg?v=${APP_VERSION}`;
const FONT_DIR = "/fonts/fontshare";

/** Every face the first screen draws with, fetched alongside the stylesheet. */
const FIRST_SCREEN_FONTS = [
  `${FONT_DIR}/satoshi/woff2/Satoshi-Regular.woff2`,
  `${FONT_DIR}/satoshi/woff2/Satoshi-Medium.woff2`,
  `${FONT_DIR}/satoshi/woff2/Satoshi-Bold.woff2`,
  `${FONT_DIR}/clash-display/woff2/ClashDisplay-Semibold.woff2`,
];

const STRUCTURED_DATA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": ["VideoGame", "WebApplication"],
  name: "Flickbean",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  image: OG_IMAGE,
  applicationCategory: "GameApplication",
  genre: "Idle game",
  gamePlatform: "Web browser",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  playMode: "SinglePlayer",
  inLanguage: "en",
  softwareVersion: APP_VERSION,
  isAccessibleForFree: true,
  isFamilyFriendly: false,
  contentRating: "Adult 18+",
  typicalAgeRange: "18-",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: {
    "@type": "Person",
    name: "Jon Bailey",
    url: "https://x.com/suddenlyjon",
  },
}).replace(/</g, "\\u003c");

export const Route = createRootRoute({
  head: ({ matches }) => {
    // Only the root matches when the URL is not a real page.
    const missing = matches[matches.length - 1]?.routeId === rootRouteId;
    const title = missing ? "Page not found - Flickbean" : SITE_TITLE;

    return {
      meta: [
        { charSet: "utf-8" },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { title },
        { name: "description", content: SITE_DESCRIPTION },
        { name: "theme-color", content: "#0c0a0b" },
        { name: "color-scheme", content: "dark" },
        { name: "rating", content: "adult" },
        { name: "application-name", content: "Flickbean" },
        { name: "apple-mobile-web-app-title", content: "Flickbean" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
        { name: "format-detection", content: "telephone=no" },
        { name: "robots", content: missing ? "noindex,follow" : "index,follow" },
        ...(missing
          ? []
          : [
              { property: "og:title", content: SITE_TITLE },
              {
                property: "og:description",
                content: "Like a tap game, except you rub. Fast strokes, wet pops, frenzy prizes.",
              },
              { property: "og:url", content: SITE_URL },
              { property: "og:type", content: "website" },
              { property: "og:image", content: OG_IMAGE },
              { property: "og:image:width", content: "1200" },
              { property: "og:image:height", content: "630" },
              { property: "og:image:type", content: "image/jpeg" },
              { property: "og:image:alt", content: SITE_TITLE },
              { property: "og:site_name", content: "Flickbean" },
              { property: "og:locale", content: "en_US" },
              { name: "twitter:card", content: "summary_large_image" },
              { name: "twitter:site", content: "@suddenlyjon" },
              { name: "twitter:creator", content: "@suddenlyjon" },
              { name: "twitter:title", content: SITE_TITLE },
              { name: "twitter:description", content: "Stop tapping. Start rubbing." },
              { name: "twitter:image", content: OG_IMAGE },
              { name: "twitter:image:alt", content: SITE_TITLE },
            ]),
      ],
      links: [
        ...(missing
          ? []
          : [
              { rel: "canonical", href: SITE_URL },
              { rel: "alternate", type: "text/plain", href: `${SITE_URL}llms.txt` },
            ]),
        ...FIRST_SCREEN_FONTS.map((href) => ({
          rel: "preload",
          href,
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous" as const,
        })),
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: `/favicon.ico?v=${APP_VERSION}`, sizes: "32x32" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        {
          rel: "apple-touch-icon",
          href: `/apple-touch-icon.png?v=${APP_VERSION}`,
          sizes: "180x180",
        },
        { rel: "apple-touch-icon", href: `/icon-512.png?v=${APP_VERSION}`, sizes: "512x512" },
        { rel: "manifest", href: "/manifest.webmanifest" },
      ],
    };
  },
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
        <Scripts />
      </body>
    </html>
  );
}
