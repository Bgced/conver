import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Deploy Cloudflare = OpenNext adapter (worker), BUKAN static export —
     export bikin server function OpenNext nggak ada isinya. Vercel tetep jalan. */
  /* QRIS di PremiumSection pakai next/image; biar nggak nggantung ke
     optimizer (Vercel) atau CF Images yang belum tentu nyala. */
  images: { unoptimized: true },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
