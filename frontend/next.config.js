/** @type {import('next').NextConfig} */
const nextConfig = {
  // In production the API is served through the frontend's own domain, so auth cookies stay first-party.
  async rewrites() {
    const backend = process.env.BACKEND_URL;
    return backend ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }] : [];
  },
};
module.exports = nextConfig;
