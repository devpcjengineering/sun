"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download } from "lucide-react";

const TABS = [
  { href: "/admin/vote", label: "ภาพรวม" },
  { href: "/admin/vote/slips", label: "สลิป" },
  { href: "/admin/vote/contestants", label: "ผู้เข้าประกวด" },
  { href: "/admin/vote/settings", label: "ตั้งค่า" },
];

/** แท็บย่อยของเมนูโหวต Miss Grand */
export function VoteTabs() {
  const pathname = usePathname();
  return (
    <div className="mb-6 flex items-center gap-2 border-b border-line">
      <nav aria-label="เมนูโหวต Miss Grand" className="-mb-px flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const active = t.href === "/admin/vote" ? pathname === t.href : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-sm transition ${
                active ? "border-brand font-medium text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
      <a
        href="/admin/vote/export"
        className="mb-1.5 inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-muted transition hover:bg-soft hover:text-ink"
        title="ส่งออกสลิปทั้งหมดเป็น CSV"
      >
        <Download className="size-4" aria-hidden />
        <span className="hidden sm:inline">CSV</span>
      </a>
    </div>
  );
}
