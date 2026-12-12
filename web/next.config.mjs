/**
 * Server-rendered site: products come live from the Ashirwad Internal System API
 * (IMS_API_URL), cached for 60 seconds. `standalone` produces a small Node server for Docker.
 */
const nextConfig = {
  output: 'standalone',
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
