"use client";
import { startTransition, useActionState, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ImagePlus } from "lucide-react";
import { Card, Field, btnGhost, inputCls } from "@/components/admin/ui";
import { FormMessage, type ActionState } from "@/components/admin/content/FormMessage";
import { SaveButton } from "@/components/admin/content/useSaveForm";
import type { VoteContestant } from "@/lib/vote/types";
import { saveContestant } from "../actions";

const MAX_SIDE = 1600;

/** ย่อรูปในเบราว์เซอร์ก่อนส่ง (ด้านยาวสุด 1600px, JPEG) ให้ไฟล์เล็กพอสำหรับ Server Action */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
  return blob ?? file;
}

export function ContestantForm({ contestant }: { contestant?: VoteContestant }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveContestant, null);
  const [file, setFile] = useState<File | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const preview = picked ?? contestant?.photoUrl ?? null;

  useEffect(() => () => {
    if (picked) URL.revokeObjectURL(picked);
  }, [picked]);

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPicked(f ? URL.createObjectURL(f) : null);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photo");
    if (file) fd.set("photo", await shrink(file), "photo.jpg");
    startTransition(() => action(fd));
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 lg:grid-cols-[1fr_18rem]">
      {contestant && <input type="hidden" name="id" value={contestant.id} />}
      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <Field label="หมายเลข">
            <input name="number" type="number" inputMode="numeric" min={1} max={99} required defaultValue={contestant?.number ?? ""} className={inputCls} />
          </Field>
          <Field label="ชื่อ">
            <input name="name" required maxLength={200} defaultValue={contestant?.name ?? ""} className={inputCls} />
          </Field>
        </div>
        <Field label="แนะนำตัวสั้น ๆ (ไม่บังคับ)">
          <textarea name="bio" rows={4} maxLength={2000} defaultValue={contestant?.bio ?? ""} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2.5 text-sm text-ink">
          <input type="checkbox" name="active" defaultChecked={contestant?.active ?? true} className="size-4 accent-brand" />
          แสดงบนหน้าโหวต
        </label>
        <input type="hidden" name="sort" value={contestant?.sort ?? ""} />
        <FormMessage state={state} />
        <div className="flex gap-2">
          <SaveButton pending={pending} />
          <Link href="/admin/vote/contestants" className={btnGhost}>
            ยกเลิก
          </Link>
        </div>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-medium text-ink">รูปผู้เข้าประกวด</p>
        <label className="group block cursor-pointer overflow-hidden rounded-xl border border-dashed border-line bg-soft transition hover:border-ink">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="aspect-[3/4] w-full object-cover object-top" />
          ) : (
            <span className="flex aspect-[3/4] flex-col items-center justify-center gap-2 text-sm text-muted">
              <ImagePlus className="size-6" aria-hidden /> เลือกรูป
            </span>
          )}
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="sr-only" />
        </label>
        <p className="text-xs text-muted">รูปแนวตั้ง 3:4 สวยที่สุด ระบบย่อรูปให้อัตโนมัติ{contestant?.photoUrl ? " · ไม่เลือกรูปใหม่ = ใช้รูปเดิม" : ""}</p>
      </Card>
    </form>
  );
}
