import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export keeps the app deployable on the AWS Amplify free tier
  // with no server runtime and no server-only secrets.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
