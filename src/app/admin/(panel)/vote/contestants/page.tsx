import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, EmptyState, PageHeader, btnPrimary } from "@/components/admin/ui";
import { voteAsset, voteLoad } from "@/lib/vote/bridge";
import { num, pad2 } from "@/lib/vote/format";
import type { VoteContestant } from "@/lib/vote/types";
import { VoteError } from "../VoteError";

export const metadata: Metadata = { title: "ผู้เข้าประกวด" };
export const dynamic = "force-dynamic";

export default async function VoteContestantsPage() {
  const res = await voteLoad<{ contestants: VoteContestant[] }>("contestants");
  return (
    <div>
      <PageHeader
        title="ผู้เข้าประกวด"
        desc="กดที่การ์ดเพื่อแก้ชื่อ รูป หรือซ่อนจากหน้าโหวต"
        action={
          <Link href="/admin/vote/contestants/new" className={btnPrimary}>
            <Plus className="size-4" aria-hidden /> เพิ่มผู้เข้าประกวด
          </Link>
        }
      />
      {!res.ok ? (
        <VoteError message={res.error} />
      ) : res.data.contestants.length === 0 ? (
        <EmptyState>ยังไม่มีผู้เข้าประกวด — กด &quot;เพิ่มผู้เข้าประกวด&quot; เพื่อเริ่มต้น</EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {res.data.contestants.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/vote/contestants/${c.id}`}
                className="block overflow-hidden rounded-2xl border border-line bg-white transition hover:border-ink hover:shadow-sm"
              >
                {c.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={voteAsset(c.photoUrl) ?? ""} alt="" loading="lazy" className={`aspect-[3/4] w-full object-cover object-top ${c.active ? "" : "opacity-50"}`} />
                ) : (
                  <div className="grid aspect-[3/4] place-items-center bg-soft text-3xl font-semibold text-muted">{pad2(c.number)}</div>
                )}
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted">หมายเลข {pad2(c.number)}</span>
                    {!c.active && <Badge>ซ่อนอยู่</Badge>}
                  </div>
                  <p className="mt-0.5 truncate font-medium text-ink">{c.name}</p>
                  <p className="text-sm text-muted">{num(c.points)} คะแนน</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
