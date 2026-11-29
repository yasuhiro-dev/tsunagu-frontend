import { fetchWithAuth } from "@/utils/fetchWithAuth";

// ガイド付きデモの最後（STEP 6）に「何が決まったか」を見せるための記録。
// 保護者は集計API（教頭のみ）を呼べないため、教頭の画面で取った値を sessionStorage に残しておく。
export type DemoSummary = {
  totalChildren?: number; // 面談が必要な児童数（全校）
  autoAssigned?: number; // STEP 3 の自動割り当てで決まった児童数
  autoSeconds?: number; // STEP 3 の自動割り当てにかかった秒数
  finalAssigned?: number; // STEP 5 の送信時点で決まっていた児童数
  siblingsTotal?: number; // 兄弟のいる家庭数
  siblingsSuccess?: number; // 兄弟が同じ日に続けて面談になった家庭数
  classCount?: number;
  familyCount?: number;
};

const STORAGE_KEY = "demo-summary";

export const loadDemoSummary = (): DemoSummary | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DemoSummary) : null;
  } catch {
    return null;
  }
};

export const saveDemoSummary = (patch: DemoSummary) => {
  try {
    const next = { ...(loadDemoSummary() ?? {}), ...patch };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 保存できなくてもデモは続けられる（STEP 6 で数字が出ないだけ）
  }
};

export const clearDemoSummary = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // 何もしない
  }
};

// STEP 5（教頭）の送信完了時点の集計を取りに行き、STEP 6 用に残す
export const recordFinalDemoSummary = async (
  classCount?: number,
  familyCount?: number,
) => {
  const res = await fetchWithAuth(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/assignment_stats`,
  );
  if (!res.ok) return;
  const stats = await res.json();
  saveDemoSummary({
    totalChildren: stats.total_count,
    finalAssigned: stats.assign_count,
    siblingsTotal: stats.siblings_stats?.total,
    siblingsSuccess: stats.siblings_stats?.success,
    classCount,
    familyCount,
  });
};
