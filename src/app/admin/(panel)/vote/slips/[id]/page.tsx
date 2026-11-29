import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/admin/ui";
import { voteLoad } from "@/lib/vote/bridge";
import { STATUS_LABEL, STATUS_TONE, bankLabel, baht, num, pad2, thaiDateTime } from "@/lib/vote/format";
import type { VoteSlip } from "@/lib/vote/types";
import { VoteError } from "../../VoteError";
import { ReviewForm } from "./ReviewForm";

export const metadata: Metadata = { title: "ตรวจสลิป" };
export const dynamic = "force-dynamic";

type Data = { slip: VoteSlip; original: VoteSlip | null; bahtPerPoint: number };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-ink">{children}</dd>
    </div>
  );
}

export default async function VoteSlipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await voteLoad<Data>(`slips/${encodeURIComponent(id)}`);
  if (!res.ok && res.status === 404) notFound();

  return (
    <div>
      <Link href="/admin/vote/slips" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> รายการสลิป
      </Link>
      {!res.ok ? (
        <VoteError message={res.error} />
      ) : (
        <SlipDetail {...res.data} />
      )}
    </div>
  );
}

function SlipDetail({ slip, original, bahtPerPoint }: Data) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-2">
        {slip.imageSrc ? (
          <a href={slip.imageSrc} target="_blank" rel="noreferrer" title="เปิดรูปขนาดเต็ม">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slip.imageSrc} alt="รูปสลิป" className="max-h-[75vh] w-full rounded-xl object-contain" />
          </a>
        ) : (
          <p className="px-4 py-16 text-center text-sm text-muted">ไม่พบรูปสลิป</p>
        )}
      </Card>

      <div className="space-y-5">
        <div>
          <Badge tone={STATUS_TONE[slip.status]}>{STATUS_LABEL[slip.status]}</Badge>
          <h1 className="mt-2 text-2xl font-semibold text-ink">
            หมายเลข {pad2(slip.contestantNumber)} {slip.contestantName}
          </h1>
          <p className="mt-1 text-sm text-muted">ส่งเมื่อ {thaiDateTime(slip.createdAt)}</p>
        </div>

        {slip.status === "duplicate" && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-sm text-brand">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              สลิปนี้ซ้ำกับรายการที่มีอยู่แล้ว คะแนนจะไม่ถูกนับซ้ำ
              {original && (
                <>
                  {" "}
                  —{" "}
                  <Link href={`/admin/vote/slips/${original.id}`} className="font-medium underline">
                    ดูสลิปต้นฉบับ ({STATUS_LABEL[original.status]})
                  </Link>
                </>
              )}
            </span>
          </div>
        )}

        <Card>
          <dl className="divide-y divide-line text-sm">
            <Row label="ยอดที่ส่งมา">{baht(slip.amount)}</Row>
            <Row label="คะแนน">{slip.status === "approved" ? `${num(slip.points)} คะแนน` : "—"}</Row>
            <Row label="ธนาคารผู้โอน">{bankLabel(slip.sendingBank)}</Row>
            <Row label="เลขอ้างอิง">
              <span className="break-all font-mono text-xs">{slip.transRef ?? "สแกน QR ไม่ได้"}</span>
            </Row>
            {slip.reviewer && (
              <Row label="ผู้ตรวจ">
                <span className="break-all">{slip.reviewer}</span>
                {slip.reviewedAt && <span className="block text-xs text-muted">{thaiDateTime(slip.reviewedAt)}</span>}
              </Row>
            )}
            {slip.note && <Row label="หมายเหตุ">{slip.note}</Row>}
          </dl>
        </Card>

        {slip.status === "pending" && (
          <Card>
            <h2 className="mb-4 font-semibold text-ink">ตรวจสลิป</h2>
            {!slip.transRef && (
              <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                ระบบอ่าน QR ในสลิปไม่ได้ ตรวจยอดและชื่อบัญชีจากรูปให้ละเอียดก่อนอนุมัติ
              </p>
            )}
            <ReviewForm id={slip.id} amount={slip.amount} bahtPerPoint={bahtPerPoint} />
          </Card>
        )}
      </div>
    </div>
  );
}
