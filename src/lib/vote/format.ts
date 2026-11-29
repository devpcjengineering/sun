import type { SlipStatus } from "./types";

// รูปแบบตัวเลข/วันเวลาของระบบโหวต — วันเวลาแสดงเป็นเวลาไทยเสมอ

export const TIME_LABEL = "เวลาไทย";
const TZ = "Asia/Bangkok";

function parts(iso: string) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(
    fmt
      .formatToParts(new Date(iso))
      .filter((x) => x.type !== "literal")
      .map((x) => [x.type, x.value]),
  );
  return p as Record<"year" | "month" | "day" | "hour" | "minute", string>;
}

/** 29/11/2026 23:05 เวลาไทย */
export function thaiDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const p = parts(iso);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute} ${TIME_LABEL}`;
}

/** ค่าสำหรับ <input type="datetime-local"> ตามเวลาไทย */
export function toDatetimeLocal(iso: string): string {
  const p = parts(iso);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function num(n: number): string {
  return n.toLocaleString("th-TH");
}

export function baht(n: number): string {
  return `${num(n)} บาท`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export const STATUS_LABEL: Record<SlipStatus, string> = {
  pending: "รอตรวจ",
  approved: "อนุมัติแล้ว",
  rejected: "ปฏิเสธแล้ว",
  duplicate: "สลิปซ้ำ",
};

export const STATUS_TONE: Record<SlipStatus, "gray" | "red" | "green" | "black"> = {
  pending: "black",
  approved: "green",
  rejected: "gray",
  duplicate: "red",
};

const BANK_NAMES: Record<string, string> = {
  "002": "ธนาคารกรุงเทพ",
  "004": "ธนาคารกสิกรไทย",
  "006": "ธนาคารกรุงไทย",
  "011": "ธนาคารทหารไทยธนชาต",
  "014": "ธนาคารไทยพาณิชย์",
  "025": "ธนาคารกรุงศรีอยุธยา",
  "069": "ธนาคารเกียรตินาคินภัทร",
  "022": "ธนาคารซีไอเอ็มบี",
  "024": "ธนาคารยูโอบี",
  "071": "ธนาคารไทยเครดิต",
  "073": "ธนาคารแลนด์ แอนด์ เฮ้าส์",
  "017": "ธนาคารซิตี้แบงก์",
  "020": "ธนาคารสแตนดาร์ดชาร์เตอร์ด",
  "030": "ธนาคารออมสิน",
  "033": "ธนาคารอาคารสงเคราะห์",
  "034": "ธนาคารเพื่อการเกษตรและสหกรณ์การเกษตร",
  TRUEMONEY: "TrueMoney",
};

export function bankLabel(code: string | null): string {
  if (!code) return "—";
  return BANK_NAMES[code] ? `${BANK_NAMES[code]} (${code})` : code;
}
