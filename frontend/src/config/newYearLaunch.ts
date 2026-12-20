export const NEW_YEAR_LAUNCH_CONFIG = {
  /** Flip to false anytime to hide the launch greeting immediately. */
  enabled: true,

  /** Auto-hides after January 7, 2027 (Sri Lanka Standard Time, UTC+05:30). */
  expiresAt: "2027-01-07T23:59:59+05:30",

  /** localStorage key so each visitor only sees the modal once. */
  storageKey: "tn_ny2027_launch_seen_v1",

  /** Visit /?preview-launch=1 anytime to preview the modal after dismissal. */
  previewQueryParam: "preview-launch",

  badge: "OFFICIAL GRAND LAUNCH · JAN 01, 2027",
  sinhalaGreeting: "සුබ නව වසරක් වේවා!",
  englishGreeting: "Happy New Year 2027",
  subtitle: "Official Launch of Thambapanni Nanaka",
  message:
    "We are honored to officially unveil Sri Lanka's curated digital archive of authenticated historical banknotes and ancient Ceylon coins. Wishing you prosperity, heritage, and timeless discoveries throughout 2027.",
  serialLine: "SERIES 2027 · GRAND LAUNCH EDITION · SRI LANKA",
  ctaLabel: "Enter the Archive",
} as const;

export function isNewYearLaunchActive(now: Date = new Date()): boolean {
  if (!NEW_YEAR_LAUNCH_CONFIG.enabled) return false;
  return now.getTime() <= new Date(NEW_YEAR_LAUNCH_CONFIG.expiresAt).getTime();
}
