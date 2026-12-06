import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // This app lives in a sub-folder of a larger repo; pin the root so Next
  // does not pick up the repository's own package-lock.json.
  turbopack: { root: path.resolve(import.meta.dirname) },
};

export default nextConfig;
