import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { voteLoad } from "@/lib/vote/bridge";
import type { VoteSettings } from "@/lib/vote/types";
import { VoteError } from "../VoteError";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "ตั้งค่าโหวต" };
export const dynamic = "force-dynamic";

export default async function VoteSettingsPage() {
  const res = await voteLoad<{ settings: VoteSettings; canManage: boolean }>("settings");
  return (
    <div>
      <PageHeader title="ตั้งค่าโหวต" desc="วันเวลาทั้งหมดเป็นเวลาไทย" />
      {!res.ok ? <VoteError message={res.error} /> : <SettingsForm settings={res.data.settings} canManage={res.data.canManage} />}
    </div>
  );
}
