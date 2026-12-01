import React from "react";
import { Box, ButtonBase } from "@mui/material";
import { LANGUAGES } from "../i18n/translations";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageSwitcher({ mode = "light", accent, accentSoft, border }) {
  const { language, setLanguage } = useLanguage();
  const isDark = mode === "dark";

  return (
    <Box
      className="hms-lang-switcher"
      role="group"
      aria-label="Language selector"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.25,
        p: 0.4,
        borderRadius: "999px",
        backgroundColor: isDark ? "rgba(15,23,42,0.72)" : "rgba(255,255,255,0.85)",
        border: `1px solid ${border || (isDark ? "rgba(148,163,184,0.28)" : "#dbe4ee")}`,
        boxShadow: isDark
          ? "inset 0 1px 2px rgba(0,0,0,0.35)"
          : "0 1px 3px rgba(15,23,42,0.06)",
      }}
    >
      {LANGUAGES.map((lang) => {
        const active = language === lang.code;
        return (
          <ButtonBase
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            aria-pressed={active}
            sx={{
              px: { xs: 1, sm: 1.4 },
              py: 0.55,
              borderRadius: "999px",
              fontSize: { xs: 12, sm: 13 },
              fontWeight: active ? 700 : 600,
              lineHeight: 1.2,
              transition: "all 0.18s ease",
              color: active
                ? isDark
                  ? "#ffffff"
                  : accent || "#1d4ed8"
                : isDark
                  ? "#cbd5e1"
                  : "#475569",
              backgroundColor: active
                ? isDark
                  ? "rgba(59,130,246,0.24)"
                  : accentSoft || "#dbeafe"
                : "transparent",
              border: active
                ? `1px solid ${isDark ? "rgba(147,197,253,0.7)" : accent || "#3b82f6"}`
                : "1px solid transparent",
              "&:hover": {
                backgroundColor: active
                  ? undefined
                  : isDark
                    ? "rgba(148,163,184,0.14)"
                    : "rgba(15,23,42,0.05)",
              },
            }}
          >
            {lang.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
