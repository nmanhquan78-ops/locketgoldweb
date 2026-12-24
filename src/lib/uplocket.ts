import type { LocketProfile, WidgetFrameItem } from "./products";

export const UPLOCKET_BASE_URL = "https://uplocket.io.vn";

const FRAMES_CACHE_TTL_MS = 5 * 60_000;
let framesCache: { fetchedAt: number; frames: WidgetFrameItem[] } | null = null;
const PACKAGES_CACHE_TTL_MS = 10 * 60_000;
let trialPackageCache: { fetchedAt: number; packageId: string | null } | null =
  null;

export async function resolveFreeTrialPackageId(): Promise<string | null> {
  const envId = process.env.UPLOCKET_TRIAL_PACKAGE_ID?.trim();
  if (envId) return envId;

  const now = Date.now();
  if (
    trialPackageCache &&
    now - trialPackageCache.fetchedAt < PACKAGES_CACHE_TTL_MS
  ) {
    return trialPackageCache.packageId;
  }

  const apiKey = getUplocketApiKey();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(`${UPLOCKET_BASE_URL}/api/v1/packages`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-KEY": apiKey,
      },
      cache: "no-store",
      signal: controller.signal,
    });
    const json = (await res.json().catch(() => null)) as {
      packages?: Array<{
        id?: string;
        packageId?: string;
        name?: string;
        price?: number;
        ctvPrice?: number;
        durationDays?: number;
        days?: number;
      }>;
      data?: Array<{
        id?: string;
        packageId?: string;
        name?: string;
        price?: number;
        ctvPrice?: number;
        durationDays?: number;
        days?: number;
      }>;
    } | null;

    const list = Array.isArray(json?.packages)
      ? json.packages
      : Array.isArray(json?.data)
        ? json.data
        : [];

    const match = list.find((p) => {
      const days = p.durationDays ?? p.days;
      const cost = p.ctvPrice ?? p.price;
      const name = (p.name ?? "").toLowerCase();
      return (
        days === 3 ||
        cost === 0 ||
        /3\s*ng|free|trial|thử|miễn phí/i.test(name)
      );
    });

    const foundId = match?.packageId ?? match?.id ?? null;
    trialPackageCache = { fetchedAt: now, packageId: foundId };
    return foundId;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function getUplocketApiKey(): string | null {
  const key = process.env.UPLOCKET_API_KEY?.trim();
  if (!key || key === "your_uplocket_api_key_here") {
    return null;
  }
  return key;
}

export function normalizeLocketUsername(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const urlMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?(?:locket\.cam|locket\.camera|uplocket\.io\.vn\/tuy-chinh\?u=)([a-zA-Z0-9._-]+)/i
  );
  if (urlMatch?.[1]) {
    const slug = urlMatch[1].replace(/^invites\//i, "");
    return slug.replace(/^@+/, "").trim();
  }

  try {
    if (trimmed.includes("://") || trimmed.includes(".")) {
      const normalizedUrl = trimmed.startsWith("http")
        ? trimmed
        : `https://${trimmed}`;
      const parsed = new URL(normalizedUrl);
      const uParam = parsed.searchParams.get("u");
      if (uParam) return uParam.replace(/^@+/, "").trim();
      const parts = parsed.pathname.split("/").filter(Boolean);
      const last = parts[parts.length - 1] ?? "";
      if (last) return last.replace(/^@+/, "").trim();
    }
  } catch {
  }

  return trimmed.replace(/^@+/, "").replace(/[^a-zA-Z0-9._-]/g, "");
}

function resolveRemoteUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  if (url.startsWith("/")) {
    return `${UPLOCKET_BASE_URL}${url}`;
  }
  return `${UPLOCKET_BASE_URL}/${url}`;
}

export async function lookupLocketProfile(rawInput: string): Promise<
  | { ok: true; profile: LocketProfile }
  | { ok: false; status: number; message: string }
> {
  const username = normalizeLocketUsername(rawInput);
  if (!username || username.length < 2) {
    return {
      ok: false,
      status: 400,
      message: "Vui lòng nhập username hoặc dán link Locket hợp lệ.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(`${UPLOCKET_BASE_URL}/api/locket/lookup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ username }),
      cache: "no-store",
      signal: controller.signal,
    });

    const data = (await res.json().catch(() => null)) as {
      success?: boolean;
      exists?: boolean;
      username?: string;
      uid?: string;
      name?: string;
      displayName?: string;
      avatar?: string | null;
      avatarUrl?: string | null;
      isActiveInSystem?: boolean;
      packageName?: string | null;
      expiresAt?: string | null;
      error?: string;
    } | null;

    if (!res.ok || !data || data.success === false || data.exists === false) {
      return {
        ok: false,
        status: res.status === 429 ? 429 : 404,
        message:
          data?.error ??
          `Không tìm thấy tài khoản @${username} trên Locket. Hãy kiểm tra lại username.`,
      };
    }

    const avatar = resolveRemoteUrl(data.avatarUrl ?? data.avatar ?? null);

    return {
      ok: true,
      profile: {
        username: data.username ?? username,
        uid: data.uid ?? "",
        name: data.displayName ?? data.name ?? username,
        avatar,
        isGold: Boolean(data.isActiveInSystem),
        packageName: data.packageName ?? null,
        expiresAt: data.expiresAt ?? null,
      },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "Không thể kết nối kiểm tra Locket lúc này. Vui lòng thử lại.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function exportLocketDnsProfile(params: {
  username: string;
  packageId: string;
  memberSinceDate?: string;
}): Promise<
  | {
      ok: true;
      data: {
        activationCode: string;
        username: string;
        installUrl: string;
        expiresAt: string;
        packageName: string;
        memberSinceDate: string;
        reused: boolean;
      };
    }
  | { ok: false; status: number; message: string }
> {
  const apiKey = getUplocketApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 500,
      message: "Máy chủ chưa cấu hình khóa kích hoạt Locket.",
    };
  }

  const cleanUsername = normalizeLocketUsername(params.username);
  if (!cleanUsername) {
    return {
      ok: false,
      status: 400,
      message: "Thiếu username Locket hợp lệ để kích hoạt.",
    };
  }

  let resolvedPackageId = params.packageId;
  if (resolvedPackageId === "auto-trial-3d") {
    const trialId = await resolveFreeTrialPackageId();
    if (!trialId) {
      return {
        ok: false,
        status: 503,
        message:
          "Gói dùng thử 3 ngày chưa mở cấp tự động trên máy chủ. Nhắn Zalo shop để nhận hồ sơ test 3 ngày ngay.",
      };
    }
    resolvedPackageId = trialId;
  }

  const payload: Record<string, string> = {
    username: cleanUsername,
    packageId: resolvedPackageId,
  };

  if (params.memberSinceDate) {
    const cleanDate = params.memberSinceDate.trim();
    if (
      cleanDate === "today" ||
      cleanDate === "classic" ||
      /^\d{4}-\d{2}-\d{2}$/.test(cleanDate)
    ) {
      payload.memberSinceDate = cleanDate;
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);

  try {
    const res = await fetch(`${UPLOCKET_BASE_URL}/api/v1/dns/export`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-API-KEY": apiKey,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: controller.signal,
    });

    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      error?: string;
      data?: {
        activationCode?: string;
        username?: string;
        installUrl?: string;
        downloadUrl?: string;
        enrollUrl?: string;
        url?: string;
        expiresAt?: string;
        packageName?: string;
        memberSinceDate?: string;
        reused?: boolean;
      };
    } | null;

    if (!res.ok || !json?.success || !json.data) {
      return {
        ok: false,
        status: res.status || 502,
        message:
          json?.error ??
          "Chưa cấp được hồ sơ DNS tự động. Liên hệ Zalo để được kích hoạt ngay.",
      };
    }

    const d = json.data;
    const installUrl =
      resolveRemoteUrl(
        d.installUrl ?? d.downloadUrl ?? d.enrollUrl ?? d.url ?? ""
      ) ?? "";

    return {
      ok: true,
      data: {
        activationCode: d.activationCode ?? "",
        username: d.username ?? cleanUsername,
        installUrl,
        expiresAt: d.expiresAt ?? "",
        packageName: d.packageName ?? "",
        memberSinceDate: d.memberSinceDate ?? "",
        reused: Boolean(d.reused),
      },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "Kết nối tới máy chủ cấp hồ sơ DNS bị gián đoạn.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

function inferFrameCategory(item: {
  name?: string;
  category?: string | null;
  categoryName?: string | null;
}): { category: string; categoryName: string } {
  if (item.category && item.categoryName) {
    return { category: item.category, categoryName: item.categoryName };
  }
  const lower = (item.name ?? "").toLowerCase();
  if (
    lower.includes("halloween") ||
    lower.includes("thu") ||
    lower.includes("quốc") ||
    lower.includes("tết") ||
    lower.includes("noel") ||
    lower.includes("giáng")
  ) {
    return { category: "holiday", categoryName: "Lễ hội" };
  }
  if (
    lower.includes("cyber") ||
    lower.includes("neon") ||
    lower.includes("anime") ||
    lower.includes("killua")
  ) {
    return { category: "cyber", categoryName: "Cyber" };
  }
  if (
    lower.includes("gold") ||
    lower.includes("vip") ||
    lower.includes("sang") ||
    lower.includes("luxury")
  ) {
    return { category: "luxury", categoryName: "Sang trọng" };
  }
  return { category: "cute", categoryName: "Dễ thương" };
}

export async function fetchWidgetFrames(): Promise<WidgetFrameItem[]> {
  const now = Date.now();
  if (framesCache && now - framesCache.fetchedAt < FRAMES_CACHE_TTL_MS) {
    return framesCache.frames;
  }

  const apiKey = getUplocketApiKey();
  if (!apiKey) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(`${UPLOCKET_BASE_URL}/api/v1/frames`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-KEY": apiKey,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) return [];

    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      frames?: {
        uid?: string;
        name?: string;
        url?: string;
        category?: string | null;
        categoryName?: string | null;
      }[];
    } | null;

    if (!json?.success || !Array.isArray(json.frames)) {
      return [];
    }

    const frames: WidgetFrameItem[] = json.frames
      .filter((f) => f.uid && f.name && f.url)
      .map((f) => {
        const cat = inferFrameCategory(f);
        return {
          uid: String(f.uid),
          name: String(f.name),
          url: resolveRemoteUrl(f.url) ?? "",
          category: cat.category,
          categoryName: cat.categoryName,
        };
      });

    framesCache = { fetchedAt: now, frames };
    return frames;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function applyWidgetFrameForUser(params: {
  username: string;
  frameUid: string;
}): Promise<{ ok: boolean; status: number; message: string }> {
  const apiKey = getUplocketApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 500,
      message: "Máy chủ chưa cấu hình khóa đổi khung.",
    };
  }

  const cleanUsername = normalizeLocketUsername(params.username);
  if (!cleanUsername || !params.frameUid) {
    return {
      ok: false,
      status: 400,
      message: "Vui lòng nhập username Locket và chọn khung viền.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(
      `${UPLOCKET_BASE_URL}/api/v1/dns/activations/${encodeURIComponent(cleanUsername)}/frame`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-API-KEY": apiKey,
        },
        body: JSON.stringify({ frameUid: params.frameUid }),
        cache: "no-store",
        signal: controller.signal,
      }
    );

    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      error?: string;
    } | null;

    if (!res.ok || !json?.success) {
      return {
        ok: false,
        status: res.status || 400,
        message:
          json?.error ??
          "Không tìm thấy hồ sơ thuộc hệ thống shop cho username này.",
      };
    }

    return {
      ok: true,
      status: 200,
      message:
        json.message ??
        `Đã áp dụng khung mới cho @${cleanUsername}. Mở lại app Locket để thấy trên widget.`,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "Không thể kết nối máy chủ đổi khung lúc này.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchLocketActivationByUsername(
  rawUsername: string
): Promise<
  | {
      ok: true;
      installUrl: string | null;
      activationCode: string | null;
      packageName: string | null;
      expiresAt: string | null;
    }
  | { ok: false }
> {
  const apiKey = getUplocketApiKey();
  const cleanUsername = normalizeLocketUsername(rawUsername);
  if (!apiKey || !cleanUsername) {
    return { ok: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);

  try {
    const res = await fetch(
      `${UPLOCKET_BASE_URL}/api/v1/dns/activations/${encodeURIComponent(cleanUsername)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "X-API-KEY": apiKey,
        },
        cache: "no-store",
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      return { ok: false };
    }

    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      data?: Record<string, unknown>;
      activation?: Record<string, unknown>;
      installUrl?: string;
      downloadUrl?: string;
      enrollUrl?: string;
      url?: string;
      activationCode?: string;
      packageName?: string;
      expiresAt?: string;
    } | null;

    if (!json || json.success === false) {
      return { ok: false };
    }

    const payload =
      (json.data && typeof json.data === "object" ? json.data : null) ??
      (json.activation && typeof json.activation === "object"
        ? json.activation
        : null) ??
      (json as Record<string, unknown>);

    const rawUrl = String(
      payload.installUrl ??
        payload.downloadUrl ??
        payload.enrollUrl ??
        payload.url ??
        ""
    ).trim();

    return {
      ok: true,
      installUrl: rawUrl ? resolveRemoteUrl(rawUrl) : null,
      activationCode: payload.activationCode
        ? String(payload.activationCode)
        : null,
      packageName: payload.packageName ? String(payload.packageName) : null,
      expiresAt: payload.expiresAt ? String(payload.expiresAt) : null,
    };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timeout);
  }
}
