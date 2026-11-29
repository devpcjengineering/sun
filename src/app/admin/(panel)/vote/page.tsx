import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Ban, CheckCircle2, Clock, Copy, ExternalLink } from "lucide-react";
import { Card, EmptyState, PageHeader, btnGhost } from "@/components/admin/ui";
import { VOTE_SITE_URL, voteLoad } from "@/lib/vote/bridge";
import { baht, num, pad2, thaiDateTime } from "@/lib/vote/format";
import type { VoteDashboard } from "@/lib/vote/types";
import { VoteError } from "./VoteError";

export const metadata: Metadata = { title: "ภาพรวม" };
export const dynamic = "force-dynamic";

const CARDS = [
  { key: "pending", label: "รอตรวจ", icon: Clock, red: true },
  { key: "approved", label: "อนุมัติแล้ว", icon: CheckCircle2, red: false },
  { key: "rejected", label: "ปฏิเสธ", icon: Ban, red: false },
  { key: "duplicate", label: "สลิปซ้ำ", icon: Copy, red: false },
] as const;

export default async function VoteDashboardPage() {
  const res = await voteLoad<VoteDashboard>("dashboard");

  return (
    <div>
      <PageHeader
        title="โหวต Miss Grand"
        desc={res.ok ? `${res.data.settings.title} · เปิด ${thaiDateTime(res.data.settings.voteStart)} ถึง ${thaiDateTime(res.data.settings.voteEnd)}` : "Popular Vote"}
        action={
          <a href={VOTE_SITE_URL} target="_blank" rel="noreferrer" className={btnGhost}>
            <ExternalLink className="size-4" aria-hidden /> เปิดหน้าโหวต
          </a>
        }
      />

      {!res.ok ? (
        <VoteError message={res.error} />
      ) : (
        <Dashboard d={res.data} />
      )}
    </div>
  );
}

function Dashboard({ d }: { d: VoteDashboard }) {
  return (
    <div className="space-y-6">
      {!d.settings.hasPromptPay && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            ยังไม่ได้ใส่เลข PromptPay ผู้โหวตจะยังสร้าง QR ไม่ได้ —{" "}
            <Link href="/admin/vote/settings" className="font-medium underline">
              ไปที่ตั้งค่าโหวต
            </Link>
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CARDS.map(({ key, label, icon: Icon, red }) => (
          <Link
            key={key}
            href={`/admin/vote/slips?status=${key}`}
            className="group rounded-2xl border border-line bg-white p-5 transition hover:border-ink hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className={`grid size-10 place-items-center rounded-xl ${red ? "bg-brand/10 text-brand" : "bg-soft text-ink"}`}>
                <Icon className="size-5" aria-hidden />
              </span>
              <ArrowRight className="size-4 text-muted opacity-0 transition group-hover:opacity-100" aria-hidden />
            </div>
            <p className="mt-4 text-3xl font-semibold text-ink">{num(d.totals[key])}</p>
            <p className="mt-0.5 text-sm text-muted">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-muted">ยอดเงินที่อนุมัติแล้ว</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{baht(d.totals.approvedAmount)}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">คะแนนรวมที่อนุมัติแล้ว</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{num(d.totals.approvedPoints)} คะแนน</p>
        </Card>
      </div>

      {d.duplicateCount > 0 && (
        <section className="rounded-2xl border border-brand/20 bg-brand/5 p-5">
          <h2 className="flex items-center gap-2 font-semibold text-brand">
            <AlertTriangle className="size-4" aria-hidden /> เตือนสลิปซ้ำ {num(d.duplicateCount)} รายการ
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {d.duplicates.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/vote/slips/${s.id}`} className="text-ink hover:underline">
                  หมายเลข {pad2(s.contestantNumber)} · {thaiDateTime(s.createdAt)}
                  {s.transRef ? ` · อ้างอิง ${s.transRef}` : ""}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">สลิปรอตรวจ</h2>
            <Link href="/admin/vote/slips?status=pending" className="text-sm text-brand hover:underline">
              ดูทั้งหมด
            </Link>
          </div>
          {d.pending.length === 0 ? (
            <EmptyState>ไม่มีสลิปรอตรวจ</EmptyState>
          ) : (
            <ul className="-mx-2 divide-y divide-line">
              {d.pending.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/vote/slips/${s.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-soft">
                    {s.imageSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.imageSrc} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="size-12 shrink-0 rounded-lg bg-soft" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        หมายเลข {pad2(s.contestantNumber)} {s.contestantName}
                      </span>
                      <span className="block text-xs text-muted">
                        {baht(s.amount)} · {thaiDateTime(s.createdAt)}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-semibold text-ink">อันดับปัจจุบัน</h2>
          {d.ranking.length === 0 ? (
            <EmptyState>ยังไม่มีผู้เข้าประกวด</EmptyState>
          ) : (
            <ol className="space-y-2">
              {d.ranking.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3 text-sm">
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${i < 3 ? "bg-ink text-white" : "bg-soft text-muted"}`}>
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink">
                    <span className="text-muted">{pad2(c.number)}</span> {c.name}
                    {!c.active && <span className="ml-1 text-xs text-muted">(ซ่อน)</span>}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ink">{num(c.points)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
