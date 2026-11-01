import { Badge } from "./types.js";

export interface ColorTheme {
  bgPrimary: string;
  bgSecondary: string;
  surfaceCard: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  actionPrimary: string;
  actionHover: string;
  badgeBg: Record<Badge["variant"], string>;
  badgeText: Record<Badge["variant"], string>;
}

export const LIGHT_THEME: ColorTheme = {
  bgPrimary: "#F8FAFC",
  bgSecondary: "#EEF3F6",
  surfaceCard: "#FFFFFF",
  borderSubtle: "#E2E8F0",
  borderStrong: "#CBD5E1",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#64748B",
  actionPrimary: "#2563EB",
  actionHover: "#1D4ED8",
  badgeBg: {
    primary: "#DBEAFE",
    secondary: "#F1F5F9",
    success: "#DCFCE7",
    warning: "#FEF9C3",
    danger: "#FEE2E2",
    info: "#E0F2FE",
    neutral: "#F3F4F6"
  },
  badgeText: {
    primary: "#1D4ED8",
    secondary: "#475569",
    success: "#15803D",
    warning: "#A16207",
    danger: "#B91C1C",
    info: "#0369A1",
    neutral: "#374151"
  }
};

export const DARK_THEME: ColorTheme = {
  bgPrimary: "#0B0F19",
  bgSecondary: "#111827",
  surfaceCard: "#1F2937",
  borderSubtle: "#374151",
  borderStrong: "#4B5563",
  textPrimary: "#F9FAFB",
  textSecondary: "#D1D5DB",
  textMuted: "#9CA3AF",
  actionPrimary: "#3B82F6",
  actionHover: "#60A5FA",
  badgeBg: {
    primary: "#1E3A8A",
    secondary: "#374151",
    success: "#14532D",
    warning: "#713F12",
    danger: "#7F1D1D",
    info: "#0C4A6E",
    neutral: "#1F2937"
  },
  badgeText: {
    primary: "#93C5FD",
    secondary: "#E5E7EB",
    success: "#86EFAC",
    warning: "#FDE047",
    danger: "#FCA5A5",
    info: "#7DD3FC",
    neutral: "#E5E7EB"
  }
};

export function getTheme(mode: "light" | "dark" = "light"): ColorTheme {
  return mode === "dark" ? DARK_THEME : LIGHT_THEME;
}

export function renderBadgeHtml(badge: Badge, theme: ColorTheme = LIGHT_THEME): string {
  const bg = theme.badgeBg[badge.variant] || theme.badgeBg.neutral;
  const color = theme.badgeText[badge.variant] || theme.badgeText.neutral;
  return `<span style="display:inline-block;padding:2px 8px;font-size:11px;font-weight:600;border-radius:12px;background:${bg};color:${color};margin-right:4px;">${badge.label}</span>`;
}

