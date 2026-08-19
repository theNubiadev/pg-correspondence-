import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  /*
   * This project sits inside a directory that contains other lockfiles, which
   * makes Next's workspace-root inference pick the wrong folder. Pinning the
   * root keeps file tracing (and therefore standalone output) correct.
   */
  outputFileTracingRoot: path.join(__dirname),

  reactStrictMode: true,
  poweredByHeader: false,

  experimental: {
    /* Keeps Server Action payloads large enough for a scanned letter upload. */
    serverActions: { bodySizeLimit: "26mb" },
  },

  images: {
    /*
     * Attachment previews are served through our own signed-URL route, and the
     * crest is a local asset, so no remote patterns are required. Anything
     * added here would widen the surface for SSRF through the image optimiser.
     */
    remotePatterns: [],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        /* An internal register must never be cached by an intermediary. */
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default nextConfig;
