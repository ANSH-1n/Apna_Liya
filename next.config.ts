//app/next.config.ts

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  async redirects() {
    return [
      // ✅ Redirect non-www → www (fixes canonical issues in GSC)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'snipercoders.in' }],
        destination: 'https://www.snipercoders.in/:path*',
        permanent: true,
      },
      // ✅ Fix 404 FAILED error in GSC
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      // ✅ Fix old Testimonials.html 404
      {
        source: '/Testimonials.html',
        destination: '/showcase',
        permanent: true,
      },
      {
        source: '/services/best-software-agency-bangalore',
        destination: '/social-media-marketing-agency-bangalore',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
