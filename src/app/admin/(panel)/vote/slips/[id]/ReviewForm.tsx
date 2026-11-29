"use client";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Field, btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";
import { FormMessage, type ActionState } from "@/components/admin/content/FormMessage";
import { useBusyWhile } from "@/lib/busy";
import { reviewSlip } from "../../actions";

export function ReviewForm({ id, amount, bahtPerPoint }: { id: string; amount: number; bahtPerPoint: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(reviewSlip, null);
  const [value, setValue] = useState(String(amount));
  const [choice, setChoice] = useState<string | null>(null);
  useBusyWhile(pending, "กำลังบันทึก…");
  const points = Math.floor((Number(value) || 0) / Math.max(1, bahtPerPoint));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const fd = new FormData(e.currentTarget);
    if (submitter?.name) fd.set(submitter.name, submitter.value);
    setChoice(submitter?.value ?? null);
    startTransition(() => action(fd));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <Field label="ยอดเงินตามสลิป (บาท)" hint={`ถ้าอนุมัติจะได้ ${points.toLocaleString("th-TH")} คะแนน`}>
        <input
          name="amount"
          type="number"
          inputMode="numeric"
          min={1}
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={inputCls}
        />
      </Field>
      <Field label="หมายเหตุ (ไม่บังคับ)">
        <textarea name="note" rows={2} maxLength={1000} className={inputCls} />
      </Field>
      <FormMessage state={state} />
      <div className="flex gap-3">
        <button name="decision" value="approved" disabled={pending} className={`${btnPrimary} flex-1`}>
          {pending && choice === "approved" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
          อนุมัติ
        </button>
        <button name="decision" value="rejected" disabled={pending} className={`${btnGhost} flex-1`}>
          {pending && choice === "rejected" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <X className="size-4" aria-hidden />}
          ปฏิเสธ
        </button>
      </div>
    </form>
  );
}
