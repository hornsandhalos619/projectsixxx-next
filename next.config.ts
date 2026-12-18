import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/sitemap.xml": ["./content/**/*"],
    "/overmind/journal/[slug]": ["./content/**/*"],
    "/overmind/journal/rss.xml": ["./content/**/*"],
    "/rss.xml": ["./content/**/*"],
  },
  async redirects() {
    return [
      {
        source: "/overmind",
        destination: "/overmind/journal",
        permanent: true,
      },
      {
        source: "/feed.xml",
        destination: "/overmind/journal/rss.xml",
        permanent: true,
      },
      {
        source: "/journal/overmind",
        destination: "/overmind/journal",
        permanent: true,
      },
      {
        source: "/journal/overmind/:path*",
        destination: "/overmind/journal/:path*",
        permanent: true,
      },
      {
        source: "/login",
        destination: "/signin",
        permanent: true,
      },
      {
        source: "/amazon",
        destination: "/picks",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
