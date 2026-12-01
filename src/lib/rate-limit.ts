// ตัวจำกัดจำนวนครั้งแบบง่ายในหน่วยความจำ (ต่อ instance ของเซิร์ฟเวอร์)
// กันสแปม/ยิงรัวจาก IP เดียวในระดับพื้นฐาน — ชั้นที่แน่นอนกว่าคือ trigger ในฐานข้อมูล
type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export function clientIp(h: Headers): string {
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}
