import type { Metadata } from "next";
import { VoteTabs } from "./VoteTabs";

export const metadata: Metadata = { title: { default: "โหวต Miss Grand", template: "%s | โหวต Miss Grand" } };

export default function VoteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <VoteTabs />
      {children}
    </>
  );
}
