import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/ui";
import { voteAsset, voteLoad } from "@/lib/vote/bridge";
import { pad2 } from "@/lib/vote/format";
import type { VoteContestant } from "@/lib/vote/types";
import { VoteError } from "../../VoteError";
import { ContestantForm } from "../ContestantForm";

export const metadata: Metadata = { title: "แก้ไขผู้เข้าประกวด" };
export const dynamic = "force-dynamic";

export default async function EditContestantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await voteLoad<{ contestant: VoteContestant }>(`contestants/${encodeURIComponent(id)}`);
  if (!res.ok && res.status === 404) notFound();
  if (!res.ok) return <VoteError message={res.error} />;
  const c = { ...res.data.contestant, photoUrl: voteAsset(res.data.contestant.photoUrl) };
  return (
    <div>
      <PageHeader title={`หมายเลข ${pad2(c.number)} ${c.name}`} />
      <ContestantForm contestant={c} />
    </div>
  );
}
