import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* QRIS di PremiumSection pakai next/image; biar nggak nggantung ke
     optimizer (Vercel) atau CF Images yang belum tentu nyala. */
  images: { unoptimized: true },
  /* 301 domain lama → domain custom, path dipertahankan. Pakai `has: host`
     biar cuma kena request yang HOST-nya konvecsi.vercel.app (termasuk
     preview) — request ke ilikepdf.cekael.my.id nggak kena, jadi nggak loop. */
  async redirects() {
    return [
      {
        source: "/:path*",
        destination: "https://ilikepdf.cekael.my.id/:path*",
        permanent: true,
        has: [{ type: "host", value: "konvecsi.vercel.app" }],
      },
    ];
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
