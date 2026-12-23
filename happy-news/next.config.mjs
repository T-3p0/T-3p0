/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["ffmpeg-static"],
  experimental: { serverActions: { bodySizeLimit: "200mb" } },
};
export default nextConfig;
