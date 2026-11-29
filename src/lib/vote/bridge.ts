import "server-only";
import { createClient } from "@/lib/supabase/server";

// เชื่อมระบบจัดการเว็บไซต์กับระบบโหวต Miss Grand (vote.sunnakhongroup.com)
// ส่ง access token ของแอดมินที่ล็อกอินอยู่ (Supabase โปรเจกต์เดียวกัน) ไปให้ API ของเว็บโหวตตรวจสิทธิ์
// ไม่ต้องตั้งค่าลับเพิ่มในเว็บหลัก — VOTE_SITE_URL ใช้เปลี่ยนปลายทางเท่านั้น (ไม่บังคับ)

export const VOTE_SITE_URL = (process.env.VOTE_SITE_URL || "https://vote.sunnakhongroup.com").replace(/\/+$/, "");

/** รูปที่เก็บแบบ path สัมพัทธ์บนเว็บโหวต (เช่น /contestants/01.svg) ให้ชี้ไปที่เว็บโหวต */
export function voteAsset(url: string | null): string | null {
  if (!url) return null;
  return url.startsWith("/") ? `${VOTE_SITE_URL}${url}` : url;
}

export class VoteBridgeError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function accessToken(): Promise<string | null> {
  const sb = await createClient();
  const {
    data: { session },
  } = await sb.auth.getSession();
  return session?.access_token ?? null;
}

export async function voteFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await accessToken();
  if (!token) throw new VoteBridgeError("กรุณาเข้าสู่ระบบอีกครั้ง", 401);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  let res: Response;
  try {
    res = await fetch(`${VOTE_SITE_URL}/api/bridge/${path.replace(/^\/+/, "")}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new VoteBridgeError("ติดต่อระบบโหวตไม่ได้ ลองใหม่อีกครั้ง", 502);
  }
  if (!res.ok) {
    let message = `ระบบโหวตตอบกลับผิดพลาด (${res.status})`;
    try {
      const body = (await res.json()) as { error?: unknown };
      if (typeof body.error === "string" && body.error) message = body.error;
    } catch {
      if (res.status === 404) message = "ระบบโหวตยังไม่เปิดให้จัดการจากที่นี่ (ไม่พบ API)";
    }
    throw new VoteBridgeError(message, res.status);
  }
  return res;
}

export async function voteJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await voteFetch(path, init);
  return (await res.json()) as T;
}

/** โหลดข้อมูลสำหรับหน้า — คืน error เป็นข้อความแทนการ throw เพื่อให้หน้าแสดงสถานะได้ */
export async function voteLoad<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  try {
    return { ok: true, data: await voteJson<T>(path) };
  } catch (err) {
    if (err instanceof VoteBridgeError) return { ok: false, error: err.message, status: err.status };
    return { ok: false, error: "เกิดข้อผิดพลาด", status: 500 };
  }
}
