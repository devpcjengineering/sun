// ชนิดข้อมูลของระบบโหวต Miss Grand (ได้จาก API ของ vote.sunnakhongroup.com — วันที่เป็น ISO string)

export type SlipStatus = "pending" | "approved" | "rejected" | "duplicate";

export type VoteSlip = {
  id: string;
  contestantId: string;
  contestantNumber: number;
  contestantName: string;
  amount: number;
  points: number;
  imageUrl: string;
  /** ลิงก์รูปสลิปแบบมีอายุ (bucket ส่วนตัว) */
  imageSrc?: string | null;
  qrPayloadHash: string | null;
  sendingBank: string | null;
  transRef: string | null;
  status: SlipStatus;
  note: string;
  duplicateOf: string | null;
  createdAt: string;
  reviewedAt: string | null;
  reviewer: string | null;
};

export type VoteContestant = {
  id: string;
  number: number;
  name: string;
  slug: string;
  photoUrl: string | null;
  bio: string;
  sort: number;
  active: boolean;
  points: number;
  approvedSlips: number;
};

export type VoteSettings = {
  title: string;
  subtitle: string;
  voteStart: string;
  voteEnd: string;
  minAmount: number;
  bahtPerPoint: number;
  promptpayId: string;
  accountName: string;
  showRanking: boolean;
};

export type VoteTotals = {
  pending: number;
  approved: number;
  rejected: number;
  duplicate: number;
  approvedAmount: number;
  approvedPoints: number;
};

export type VoteDashboard = {
  totals: VoteTotals;
  pending: VoteSlip[];
  pendingCount: number;
  duplicates: VoteSlip[];
  duplicateCount: number;
  ranking: VoteContestant[];
  settings: { title: string; voteStart: string; voteEnd: string; hasPromptPay: boolean };
};
