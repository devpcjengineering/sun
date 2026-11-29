import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { ContestantForm } from "../ContestantForm";

export const metadata: Metadata = { title: "เพิ่มผู้เข้าประกวด" };

export default function NewContestantPage() {
  return (
    <div>
      <PageHeader title="เพิ่มผู้เข้าประกวด" />
      <ContestantForm />
    </div>
  );
}
