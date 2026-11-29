import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader } from "@/components/admin/ui";
import { voteLoad } from "@/lib/vote/bridge";
import { STATUS_LABEL, STATUS_TONE, bankLabel, baht, pad2, thaiDateTime } from "@/lib/vote/format";
import type { VoteSlip } from "@/lib/vote/types";
import { VoteError } from "../VoteError";

export const metadata: Metadata = { title: "ตรวจสลิป" };
export const dynamic = "force-dynamic";

const FILTERS = [
  ["all", "ทั้งหมด"],
  ["pending", "รอตรวจ"],
  ["approved", "อนุมัติ"],
  ["rejected", "ปฏิเสธ"],
  ["duplicate", "ซ้ำ"],
] as const;

export default async function VoteSlipsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: raw } = await searchParams;
  const status = FILTERS.some(([k]) => k === raw) ? (raw as string) : "all";
  const res = await voteLoad<{ slips: VoteSlip[] }>(`slips?status=${status}`);

  return (
    <div>
      <PageHeader title="ตรวจสลิป" desc="คะแนนจะนับเมื่ออนุมัติสลิปแล้วเท่านั้น" />
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([key, label]) => (
          <Link
            key={key}
            href={key === "all" ? "/admin/vote/slips" : `/admin/vote/slips?status=${key}`}
            aria-current={status === key ? "page" : undefined}
            className={`rounded-full px-3 py-1 text-sm transition ${
              status === key ? "bg-ink text-white" : "border border-line bg-white text-ink hover:bg-soft"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {!res.ok ? (
        <VoteError message={res.error} />
      ) : res.data.slips.length === 0 ? (
        <EmptyState>ยังไม่มีรายการ</EmptyState>
      ) : (
        <ul className="space-y-2">
          {res.data.slips.map((s) => (
            <li key={s.id}>
              <Link
                href={`/admin/vote/slips/${s.id}`}
                className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition hover:border-ink sm:gap-4"
              >
                {s.imageSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.imageSrc} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="size-14 shrink-0 rounded-lg bg-soft" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">
                    หมายเลข {pad2(s.contestantNumber)} {s.contestantName}
                  </p>
                  <p className="text-sm text-muted">
                    {baht(s.amount)} · {thaiDateTime(s.createdAt)}
                  </p>
                  <p className="truncate text-xs text-muted/80">
                    {s.transRef ? `${bankLabel(s.sendingBank)} · ${s.transRef}` : "สแกน QR ในสลิปไม่ได้"}
                  </p>
                </div>
                <Badge tone={STATUS_TONE[s.status]}>{STATUS_LABEL[s.status]}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
