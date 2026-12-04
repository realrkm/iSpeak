import React from "react";
import type { LanguageCode } from "./types";

export interface LanguageTheme {
  code: LanguageCode;
  name: string;
  englishName: string;
  hex: string;
  secondaryHex: string;
  softBg: string;
  bannerGradient: string;
}

export const LANGUAGE_THEMES: Record<LanguageCode, LanguageTheme> = {
  en: {
    code: "en",
    name: "English",
    englishName: "English",
    hex: "#2563EB",
    secondaryHex: "#DC2626",
    softBg: "rgba(37, 99, 235, 0.09)",
    bannerGradient:
      "linear-gradient(115deg, #2563EB 0%, #60A5FA 36%, #DC2626 72%, #1E3A8A 100%)",
  },
  es: {
    code: "es",
    name: "Español",
    englishName: "Spanish",
    hex: "#4338CA",
    secondaryHex: "#F59E0B",
    softBg: "rgba(67, 56, 202, 0.09)",
    bannerGradient:
      "linear-gradient(115deg, #F97316 0%, #EC4899 36%, #7C3AED 72%, #312E81 100%)",
  },
  ja: {
    code: "ja",
    name: "日本語",
    englishName: "Japanese",
    hex: "#4338CA",
    secondaryHex: "#EC4899",
    softBg: "rgba(67, 56, 202, 0.09)",
    bannerGradient:
      "linear-gradient(115deg, #FB7185 0%, #D946EF 38%, #6366F1 74%, #1E1B4B 100%)",
  },
  zh: {
    code: "zh",
    name: "中文",
    englishName: "Mandarin Chinese",
    hex: "#4338CA",
    secondaryHex: "#E11D48",
    softBg: "rgba(67, 56, 202, 0.09)",
    bannerGradient:
      "linear-gradient(115deg, #EF4444 0%, #F59E0B 34%, #7C3AED 72%, #312E81 100%)",
  },
  sw: {
    code: "sw",
    name: "Kiswahili",
    englishName: "Kiswahili",
    hex: "#4338CA",
    secondaryHex: "#16A34A",
    softBg: "rgba(67, 56, 202, 0.09)",
    bannerGradient:
      "linear-gradient(115deg, #F59E0B 0%, #10B981 36%, #4338CA 74%, #1E1B4B 100%)",
  },
  fr: {
    code: "fr",
    name: "Français",
    englishName: "French",
    hex: "#4338CA",
    secondaryHex: "#2563EB",
    softBg: "rgba(67, 56, 202, 0.09)",
    bannerGradient:
      "linear-gradient(115deg, #3B82F6 0%, #8B5CF6 42%, #4338CA 76%, #1E1B4B 100%)",
  },
};

export const ORDERED_LANGUAGES: LanguageCode[] = ["en", "es", "ja", "zh", "sw", "fr"];

export function LanguageFlag({
  code,
  size = 22,
  className = "",
}: {
  code: LanguageCode;
  size?: number;
  className?: string;
}) {
  const id = `flag-clip-${code}-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 rounded-full shadow-xs ${className}`}
    >
      <defs>
        <clipPath id={id}>
          <circle cx="18" cy="18" r="18" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {code === "en" && (
          <>
            <rect width="36" height="36" fill="#1D4ED8" />
            <rect width="36" height="3" y="3" fill="#FFFFFF" />
            <rect width="36" height="3" y="9" fill="#FFFFFF" />
            <rect width="36" height="3" y="15" fill="#FFFFFF" />
            <rect width="36" height="3" y="21" fill="#FFFFFF" />
            <rect width="36" height="3" y="27" fill="#FFFFFF" />
            <rect width="36" height="3" y="33" fill="#FFFFFF" />
            <rect width="16" height="16" x="0" y="0" fill="#1E3A8A" />
            <path d="M0 0L16 16M16 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M0 0L16 16M16 0L0 16" stroke="#DC2626" strokeWidth="1" />
            <rect width="36" height="2" y="17" fill="#DC2626" />
            <rect width="2" height="36" x="17" fill="#DC2626" />
          </>
        )}
        {code === "es" && (
          <>
            <rect width="36" height="36" fill="#FACC15" />
            <rect width="36" height="9" y="0" fill="#DC2626" />
            <rect width="36" height="9" y="27" fill="#DC2626" />
            <rect x="9" y="13" width="5" height="10" rx="2" fill="#DC2626" />
            <circle cx="11.5" cy="16" r="1.4" fill="#FACC15" />
          </>
        )}
        {code === "ja" && (
          <>
            <rect width="36" height="36" fill="#FFFFFF" />
            <circle cx="18" cy="18" r="8.2" fill="#E11D48" />
          </>
        )}
        {code === "zh" && (
          <>
            <rect width="36" height="36" fill="#DC2626" />
            <polygon
              points="10,7 11.4,11.2 15.8,11.2 12.2,13.8 13.6,18 10,15.4 6.4,18 7.8,13.8 4.2,11.2 8.6,11.2"
              fill="#FACC15"
            />
            <circle cx="18.5" cy="6.5" r="1.3" fill="#FACC15" />
            <circle cx="21" cy="10" r="1.3" fill="#FACC15" />
            <circle cx="20.8" cy="14.2" r="1.3" fill="#FACC15" />
            <circle cx="18" cy="17.5" r="1.3" fill="#FACC15" />
          </>
        )}
        {code === "sw" && (
          <>
            <rect width="36" height="11" y="0" fill="#111827" />
            <rect width="36" height="2" y="11" fill="#FFFFFF" />
            <rect width="36" height="10" y="13" fill="#DC2626" />
            <rect width="36" height="2" y="23" fill="#FFFFFF" />
            <rect width="36" height="11" y="25" fill="#16A34A" />
            <line x1="13" y1="7" x2="23" y2="29" stroke="#FFFFFF" strokeWidth="1.6" />
            <line x1="23" y1="7" x2="13" y2="29" stroke="#FFFFFF" strokeWidth="1.6" />
            <ellipse cx="18" cy="18" rx="4.2" ry="7.8" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.2" />
            <ellipse cx="18" cy="18" rx="1.5" ry="4.5" fill="#111827" />
          </>
        )}
        {code === "fr" && (
          <>
            <rect width="12" height="36" x="0" fill="#1D4ED8" />
            <rect width="12" height="36" x="12" fill="#FFFFFF" />
            <rect width="12" height="36" x="24" fill="#DC2626" />
          </>
        )}
      </g>
      <circle cx="18" cy="18" r="17.25" stroke="rgba(17,27,70,0.12)" strokeWidth="1.5" />
    </svg>
  );
}

export function CulturalSkyline({ code }: { code: LanguageCode }) {
  return (
    <svg
      viewBox="0 0 540 190"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 h-full w-auto max-w-[65%] select-none opacity-90"
    >
      {/* Warm golden sun disc */}
      <circle cx="388" cy="112" r="56" fill="url(#sun-glow)" opacity="0.72" />
      <defs>
        <radialGradient id="sun-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="65%" stopColor="#FB923C" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Distant horizon hills / clouds */}
      <path
        d="M10 190 C90 155, 180 148, 270 164 C350 176, 440 142, 540 158 L540 190 Z"
        fill="#2E1065"
        opacity="0.38"
      />

      {code === "es" && (
        <g fill="#3B1D7A">
          {/* Sagrada Familia & Spanish Cathedral Spires */}
          <path d="M180 190V145H215V190H180Z" opacity="0.65" />
          <path d="M235 190V125L242 52L249 125V190H235Z" />
          <path d="M254 190V115L262 34L270 115V190H254Z" />
          <path d="M275 190V110L285 24L295 110V190H275Z" />
          <path d="M300 190V122L308 46L316 122V190H300Z" />
          <path d="M225 190V136H326V190H225Z" />
          <path d="M400 190V118L408 78L416 118V190H400Z" opacity="0.85" />
          <path d="M420 190V106L432 62L444 106V190H420Z" opacity="0.9" />
          <path d="M448 190V128L456 92L464 128V190H448Z" opacity="0.8" />
          <path d="M385 190V142H488V190H385Z" opacity="0.9" />
        </g>
      )}

      {code === "ja" && (
        <g fill="#311B6E">
          {/* Mt. Fuji + Five-story Pagoda + Torii */}
          <path d="M145 190L245 86H278L378 190H145Z" opacity="0.45" />
          <path d="M232 100L245 86H278L291 100L276 96L262 103L248 96L232 100Z" fill="#FFF" opacity="0.55" />
          <path d="M398 62H458L448 72H408L398 62Z" />
          <path d="M392 88H464L452 98H404L392 88Z" />
          <path d="M386 116H470L456 128H400L386 116Z" />
          <rect x="412" y="50" width="32" height="140" />
          <rect x="426" y="28" width="4" height="28" />
          {/* Torii gate */}
          <path d="M292 132H352V140H292V132Z" />
          <rect x="304" y="138" width="6" height="52" />
          <rect x="334" y="138" width="6" height="52" />
        </g>
      )}

      {code === "zh" && (
        <g fill="#3B1D7A">
          {/* Temple of Heaven triple roof + Oriental Pearl silhouette */}
          <path d="M225 138L275 112L325 138H225Z" />
          <path d="M238 114L275 90L312 114H238Z" />
          <path d="M250 92L275 68L300 92H250Z" />
          <rect x="238" y="138" width="74" height="52" />
          <rect x="428" y="36" width="6" height="154" />
          <circle cx="431" cy="78" r="11" />
          <circle cx="431" cy="128" r="16" />
          <rect x="386" y="118" width="24" height="72" opacity="0.8" />
          <rect x="462" y="102" width="28" height="88" opacity="0.85" />
        </g>
      )}

      {code === "sw" && (
        <g fill="#2E1B69">
          {/* KICC Tower + East African Skyline & Acacia Silhouette */}
          <ellipse cx="282" cy="74" rx="22" ry="6" />
          <rect x="268" y="76" width="28" height="114" />
          <rect x="230" y="114" width="28" height="76" opacity="0.8" />
          <rect x="308" y="102" width="26" height="88" opacity="0.85" />
          {/* Acacia tree */}
          <path d="M432 190V142L414 126M432 146L452 128" stroke="#2E1B69" strokeWidth="5" />
          <ellipse cx="432" cy="122" rx="42" ry="9" />
          <ellipse cx="408" cy="128" rx="22" ry="6" />
          <ellipse cx="456" cy="127" rx="24" ry="6" />
        </g>
      )}

      {code === "fr" && (
        <g fill="#311B6E">
          {/* Eiffel Tower & Parisian Rooftops */}
          <path d="M286 24H292L302 115L324 190H306L296 152H282L272 190H254L276 115L286 24Z" />
          <rect x="272" y="112" width="34" height="6" />
          <rect x="264" y="146" width="50" height="7" />
          <path d="M365 190V132L385 116L405 132V190H365Z" opacity="0.85" />
          <rect x="415" y="126" width="68" height="64" opacity="0.85" />
          <rect x="436" y="148" width="24" height="42" fill="#4C1D95" opacity="0.5" />
        </g>
      )}

      {/* Foreground city base */}
      <path d="M120 190C210 174 360 170 540 178V190H120Z" fill="#1E1B4B" opacity="0.7" />
    </svg>
  );
}

export function WorldMapWatermark() {
  return (
    <svg
      viewBox="0 0 380 150"
      fill="currentColor"
      aria-hidden="true"
      className="pointer-events-none select-none text-indigo-900/[0.06] dark:text-indigo-300/[0.06]"
    >
      <path d="M28 32c18-8 44-6 58 6 8 7 4 19-6 25-12 7-15 16-9 27 5 9 14 14 11 26-3 12-16 19-25 11-8-7-10-21-17-30-9-11-24-15-26-31-2-14 3-28 14-34z" />
      <path d="M148 22c24-7 58-5 82 5 19 8 36 18 56 16 18-2 36 8 42 23 5 13-6 26-20 29-16 3-31-4-46 3-12 6-14 22-26 28-14 7-31-2-36-16-4-12 4-25-6-34-11-9-29-4-41-13-11-9-14-34-5-41z" />
      <path d="M168 74c14-3 29 4 33 18 4 14-4 32-17 39-12 6-24-4-25-17-1-14-3-37 9-40z" />
      <path d="M294 98c13-4 28 2 33 14 4 10-5 21-17 22-13 1-25-9-23-21 1-7 3-13 7-15z" />
      <circle cx="112" cy="18" r="8" />
      <circle cx="338" cy="76" r="5" />
    </svg>
  );
}

export function getGreetingByHour(): string {
  if (typeof window === "undefined") return "Welcome back";
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 18) return "Good afternoon";
  return "Good evening";
}
