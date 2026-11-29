import { AlertTriangle } from "lucide-react";

/** แสดงเมื่อเรียกระบบโหวตไม่สำเร็จ */
export function VoteError({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-sm text-brand">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  );
}
