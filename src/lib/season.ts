export type SeasonId = "normal" | "tet" | "halloween" | "christmas";

export interface SeasonMeta {
  id: SeasonId;
  label: string;
  welcomeBadge: string;
  welcomeSubtitle: string;
  heroGreeting: string;
}

export const SEASON_LIST: readonly SeasonMeta[] = [
  {
    id: "normal",
    label: "Ngày thường",
    welcomeBadge: "GOLD VIP",
    welcomeSubtitle: "Trọn vẹn từng khoảnh khắc cùng Locket",
    heroGreeting: "COMBO 3 TRONG 1 · TỪ 35K",
  },
  {
    id: "tet",
    label: "Tết",
    welcomeBadge: "TẾT SUM VẦY",
    welcomeSubtitle: "Khai xuân rực rỡ — Nâng Gold lì xì đầu năm",
    heroGreeting: "TẾT SUM VẦY · LÌ XÌ GOLD",
  },
  {
    id: "halloween",
    label: "Halloween",
    welcomeBadge: "ĐÊM LỄ HỘI",
    welcomeSubtitle: "Bật khung ma mị — Rực sáng màn hình khóa",
    heroGreeting: "HALLOWEEN · KHO KHUNG VIỀN",
  },
  {
    id: "christmas",
    label: "Giáng Sinh",
    welcomeBadge: "MERRY XMAS",
    welcomeSubtitle: "Mùa tuyết ấm áp — Gửi ảnh Gold tới người thương",
    heroGreeting: "NOEL · FREE SPOTIFY DNS",
  },
] as const;

export function getSeasonMeta(id: SeasonId): SeasonMeta {
  return SEASON_LIST.find((s) => s.id === id) ?? SEASON_LIST[0];
}

// WHY: Auto-detects Vietnamese Tet window, late-Oct Halloween, and Dec Christmas; defaults to Obsidian Gold otherwise.
export function detectCurrentSeason(date: Date = new Date()): SeasonId {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (month === 10 && day >= 24) return "halloween";
  if (month === 11 && day <= 2) return "halloween";

  if (month === 12 && day >= 1 && day <= 28) return "christmas";

  if ((month === 1 && day >= 18) || (month === 2 && day <= 20)) return "tet";

  return "normal";
}
