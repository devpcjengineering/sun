"use client";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { FormMessage } from "@/components/admin/content/FormMessage";
import { SaveButton, useSaveForm } from "@/components/admin/content/useSaveForm";
import { toDatetimeLocal } from "@/lib/vote/format";
import type { VoteSettings } from "@/lib/vote/types";
import { saveVoteSettings } from "../actions";

export function SettingsForm({ settings: s, canManage }: { settings: VoteSettings; canManage: boolean }) {
  const { state, pending, onSubmit } = useSaveForm(saveVoteSettings);
  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5">
      {!canManage && (
        <p className="rounded-lg bg-soft px-3 py-2 text-sm text-muted">ดูได้อย่างเดียว — เฉพาะ Administrator หรือ Developer ที่แก้ตั้งค่าโหวตได้</p>
      )}
      <fieldset disabled={!canManage} className="space-y-5">
        <Card className="space-y-4">
          <h2 className="font-semibold text-ink">ช่วงเวลาโหวต</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="เปิดโหวต (เวลาไทย)">
              <input name="voteStart" type="datetime-local" required defaultValue={toDatetimeLocal(s.voteStart)} className={inputCls} />
            </Field>
            <Field label="ปิดโหวต (เวลาไทย)">
              <input name="voteEnd" type="datetime-local" required defaultValue={toDatetimeLocal(s.voteEnd)} className={inputCls} />
            </Field>
          </div>
          <Field label="ยอดขั้นต่ำต่อครั้ง (บาท)" hint={`1 บาท = ${s.bahtPerPoint === 1 ? "1 คะแนน" : `1/${s.bahtPerPoint} คะแนน`}`}>
            <input name="minAmount" type="number" inputMode="numeric" min={1} required defaultValue={s.minAmount} className={`${inputCls} sm:max-w-[12rem]`} />
          </Field>
          <input type="hidden" name="bahtPerPoint" value={s.bahtPerPoint} />
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold text-ink">บัญชีรับเงิน PromptPay</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="เลข PromptPay" hint="เบอร์มือถือ 10 หลัก / เลขผู้เสียภาษี 13 หลัก / e-Wallet 15 หลัก">
              <input name="promptpayId" inputMode="numeric" maxLength={32} defaultValue={s.promptpayId} className={inputCls} autoComplete="off" />
            </Field>
            <Field label="ชื่อบัญชีที่แสดงคู่ QR">
              <input name="accountName" maxLength={200} defaultValue={s.accountName} className={inputCls} />
            </Field>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold text-ink">หน้าโหวต</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ชื่องาน">
              <input name="title" required maxLength={200} defaultValue={s.title} className={inputCls} />
            </Field>
            <Field label="ข้อความรอง">
              <input name="subtitle" required maxLength={200} defaultValue={s.subtitle} className={inputCls} />
            </Field>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-ink">
            <input type="checkbox" name="showRanking" defaultChecked={s.showRanking} className="size-4 accent-brand" />
            แสดงอันดับคะแนนสดบนหน้าโหวต
          </label>
        </Card>
      </fieldset>
      {canManage && (
        <div className="flex flex-wrap items-center gap-3">
          <SaveButton pending={pending}>บันทึกการตั้งค่า</SaveButton>
          <FormMessage state={state} />
        </div>
      )}
    </form>
  );
}
