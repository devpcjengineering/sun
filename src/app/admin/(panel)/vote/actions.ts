"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/components/admin/content/FormMessage";
import { getAdminUser } from "@/lib/supabase/server";
import { VoteBridgeError, voteJson } from "@/lib/vote/bridge";

const NO_PERMISSION: ActionState = { ok: false, error: "ไม่มีสิทธิ์ดำเนินการ — กรุณาเข้าสู่ระบบแอดมินอีกครั้ง" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorState(err: unknown): ActionState {
  if (err instanceof VoteBridgeError) return { ok: false, error: err.message };
  return { ok: false, error: "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง" };
}

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export async function reviewSlip(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await getAdminUser())) return NO_PERMISSION;
  const id = str(fd, "id");
  const decision = str(fd, "decision");
  if (!UUID.test(id)) return { ok: false, error: "ไม่พบสลิป" };
  if (decision !== "approved" && decision !== "rejected") return { ok: false, error: "เลือกอนุมัติหรือปฏิเสธ" };
  try {
    await voteJson(`slips/${id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, amount: str(fd, "amount"), note: str(fd, "note") }),
    });
  } catch (err) {
    return errorState(err);
  }
  revalidatePath("/admin/vote", "layout");
  redirect(`/admin/vote/slips/${id}`);
}

export async function saveContestant(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await getAdminUser())) return NO_PERMISSION;
  const out = new FormData();
  for (const key of ["id", "number", "name", "bio", "sort"]) out.set(key, str(fd, key));
  out.set("active", fd.get("active") === "on" ? "on" : "");
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 4 * 1024 * 1024) return { ok: false, error: "รูปใหญ่เกิน 4 MB" };
    out.set("photo", photo, photo.name || "photo.jpg");
  }
  try {
    await voteJson("contestants", { method: "POST", body: out });
  } catch (err) {
    return errorState(err);
  }
  revalidatePath("/admin/vote", "layout");
  redirect("/admin/vote/contestants");
}

export async function saveVoteSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await getAdminUser())) return NO_PERMISSION;
  try {
    await voteJson("settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: str(fd, "title"),
        subtitle: str(fd, "subtitle"),
        voteStart: str(fd, "voteStart"),
        voteEnd: str(fd, "voteEnd"),
        minAmount: str(fd, "minAmount"),
        bahtPerPoint: str(fd, "bahtPerPoint"),
        promptpayId: str(fd, "promptpayId"),
        accountName: str(fd, "accountName"),
        showRanking: fd.get("showRanking") === "on",
      }),
    });
  } catch (err) {
    return errorState(err);
  }
  revalidatePath("/admin/vote", "layout");
  return { ok: true, message: "บันทึกการตั้งค่าแล้ว" };
}
