import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/supabase/server";
import { VoteBridgeError, voteFetch } from "@/lib/vote/bridge";

export const dynamic = "force-dynamic";

/** ส่งออกสลิปทั้งหมดเป็น CSV (ดึงจากระบบโหวต) */
export async function GET(req: Request) {
  if (!(await getAdminUser())) return NextResponse.redirect(new URL("/login", req.url));
  try {
    const res = await voteFetch("export");
    return new NextResponse(await res.arrayBuffer(), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=missgrand-kanchanaburi-votes.csv",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message = err instanceof VoteBridgeError ? err.message : "ส่งออกไม่สำเร็จ";
    return new NextResponse(message, { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}
