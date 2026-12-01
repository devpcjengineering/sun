import type { NextConfig } from "next";

// Security headers ทุกหน้า — CSP จำกัดสคริปต์ให้มาจากเว็บเราเท่านั้น (ไม่มีสคริปต์ภายนอก; inline ของ Next ยังต้องใช้)
// แต่กันการฝังเว็บใน iframe ของเว็บอื่น (clickjacking), <base> injection และ plugin/object
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value:
      "script-src 'self' 'unsafe-inline' https://vercel.live https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; worker-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; upgrade-insecure-requests",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/next-image-loader.ts",
    formats: ["image/avif", "image/webp"],
    // ลดจำนวนขนาดที่สร้างใน srcset (ค่าเริ่มต้น 16 ขนาด) — ช่วยให้ HTML เล็กลงมาก
    deviceSizes: [640, 960, 1280, 1920],
    imageSizes: [96, 192, 384],
  },
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
