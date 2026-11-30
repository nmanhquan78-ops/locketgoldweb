export const BANK_CONFIG = {
  BANK_ID: "MBBank",
  ACCOUNT_NO: "0889662225",
  ACCOUNT_NAME: "NGUYEN MANH QUAN",
  BANK_LABEL: "MB Bank",
} as const;

export const SEPAY_WORKER_URL =
  process.env.SEPAY_WORKER_URL?.trim() ||
  "https://locket-sepay-webhook.nmanhquan78.workers.dev";

export const CONTACT_CONFIG = {
  zaloPhone: "0889662225",
  zaloUrl: "https://zalo.me/0889662225",
  facebookUrl: "https://www.facebook.com/mt.nmq",
  tiktokUrl: "https://www.tiktok.com/@wuanstillacow",
  tiktokHandle: "@wuanstillacow",
  githubCreditUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL?.trim() ||
    "https://github.com/broamstuck-cybr",
  discordCreditUrl:
    process.env.NEXT_PUBLIC_DISCORD_URL?.trim() || "https://discord.com",
} as const;

const MAX_TRANSFER_NOTE_LENGTH = 25;

export function formatVND(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "0đ";
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${formatted}đ`;
}

export function sanitizeTransferNote(contact: string): string {
  const trimmed = contact.trim();
  if (!trimmed) {
    return "";
  }
  const asciiAlphanumeric = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, MAX_TRANSFER_NOTE_LENGTH);

  if (asciiAlphanumeric.length > 0) {
    return asciiAlphanumeric;
  }

  return trimmed.slice(0, MAX_TRANSFER_NOTE_LENGTH);
}

export function buildVietQRUrl(amount: number, transferNote: string): string {
  const safeAmount = Number.isFinite(amount)
    ? Math.max(0, Math.round(amount))
    : 0;
  const safeNote = transferNote
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, MAX_TRANSFER_NOTE_LENGTH)
    .trim();

  const query = [
    `acc=${encodeURIComponent(BANK_CONFIG.ACCOUNT_NO)}`,
    `bank=${encodeURIComponent(BANK_CONFIG.BANK_ID)}`,
    `amount=${safeAmount}`,
    `des=${encodeURIComponent(safeNote)}`,
    `template=compact`,
  ].join("&");

  return `https://qr.sepay.vn/img?${query}`;
}
