/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security"
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ik.imagekit.io", pathname: "/**" },
      // Legacy: existing photos still live on Cloudinary until re-uploaded.
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }
      // When you move off ImageKit, add your self-hosted media host here, e.g.:
      // { protocol: "https", hostname: "media.allinonedreamplace.in", pathname: "/**" },
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }
        ]
      }
    ];
  }
};

export default nextConfig;
