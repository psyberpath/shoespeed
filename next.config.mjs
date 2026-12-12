/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Photo payloads arrive at the server action as compressed (<500KB) data URLs,
      // but allow headroom for admin-laptop uploads and retries.
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
