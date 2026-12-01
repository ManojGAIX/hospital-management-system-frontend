import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeModeContext = createContext({
  themeMode: "light",
  setThemeMode: () => {},
  themePreset: "hospital-classic",
  setThemePreset: () => {},
});

const savedInlineStyles = new WeakMap();
const adaptedElements = new Set();

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH", "IMG", "VIDEO", "CANVAS"]);

function parseRgba(str) {
  if (!str || str === "transparent") return null;
  const match = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!match) return null;
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] !== undefined ? Number(match[4]) : 1,
  };
}

function isVeryLightBg(rgba) {
  if (!rgba || rgba.a < 0.25) return false;
  return Math.min(rgba.r, rgba.g, rgba.b) >= 232;
}

function isLightGradient(bgImage) {
  if (!bgImage || bgImage === "none" || !bgImage.includes("gradient")) return false;
  const matches = [...bgImage.matchAll(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/gi)];
  if (!matches.length) return false;
  return matches.every((m) => Math.min(Number(m[1]), Number(m[2]), Number(m[3])) >= 225);
}

function rememberStyle(el) {
  if (!savedInlineStyles.has(el)) {
    savedInlineStyles.set(el, {
      background: el.style.background,
      backgroundColor: el.style.backgroundColor,
      backgroundImage: el.style.backgroundImage,
      color: el.style.color,
      borderColor: el.style.borderColor,
    });
    adaptedElements.add(el);
  }
}

function restoreAllDarkOverrides() {
  for (const el of adaptedElements) {
    if (!el.isConnected) {
      adaptedElements.delete(el);
      continue;
    }
    const orig = savedInlineStyles.get(el);
    if (orig) {
      el.style.background = orig.background;
      el.style.backgroundColor = orig.backgroundColor;
      el.style.backgroundImage = orig.backgroundImage;
      el.style.color = orig.color;
      el.style.borderColor = orig.borderColor;
    }
    savedInlineStyles.delete(el);
    adaptedElements.delete(el);
  }
}

function getEffectiveBgLightness(el) {
  let curr = el;
  while (curr && curr.nodeType === Node.ELEMENT_NODE) {
    const cs = window.getComputedStyle(curr);
    if (cs.backgroundImage && cs.backgroundImage !== "none") {
      return isLightGradient(cs.backgroundImage) ? "light" : "colored";
    }
    const rgba = parseRgba(cs.backgroundColor);
    if (rgba && rgba.a >= 0.5) {
      if (Math.min(rgba.r, rgba.g, rgba.b) >= 200) return "light";
      return "dark";
    }
    curr = curr.parentElement;
  }
  return "dark";
}

function adaptElementForDark(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
  if (SKIP_TAGS.has(el.tagName)) return;
  if (el.closest(".rx-print-root, .no-dark")) return;

  // Keep contained buttons / chips with explicit light styling intact
  const isButton = el.tagName === "BUTTON" || el.classList.contains("MuiButton-root");
  const cs = window.getComputedStyle(el);

  if (!isButton) {
    const bgRgba = parseRgba(cs.backgroundColor);
    const hasLightGrad = isLightGradient(cs.backgroundImage);

    if (hasLightGrad) {
      rememberStyle(el);
      el.style.setProperty("background-image", "none", "important");
      el.style.setProperty("background-color", "#111c33", "important");
    } else if (isVeryLightBg(bgRgba)) {
      rememberStyle(el);
      const isTableHead = Boolean(el.closest("thead, .MuiTableHead-root"));
      const nextBg = isTableHead ? "#172542" : "#111c33";
      el.style.setProperty("background-color", nextBg, "important");
    }

    // Soften bright light borders
    const borderRgba = parseRgba(cs.borderTopColor);
    if (borderRgba && borderRgba.a >= 0.4 && Math.min(borderRgba.r, borderRgba.g, borderRgba.b) >= 205) {
      rememberStyle(el);
      el.style.setProperty("border-color", "rgba(148, 163, 184, 0.18)", "important");
    }
  }

  // Lighten dark text only when sitting on a dark background
  const textRgba = parseRgba(cs.color);
  if (textRgba && Math.max(textRgba.r, textRgba.g, textRgba.b) <= 115) {
    const effectiveBg = getEffectiveBgLightness(el);
    if (effectiveBg === "dark") {
      rememberStyle(el);
      const isMuted = Math.min(textRgba.r, textRgba.g, textRgba.b) >= 75;
      el.style.setProperty("color", isMuted ? "#94a3b8" : "#e2e8f0", "important");
    }
  }
}

function adaptSubtreeForDark(root) {
  if (!root || root.nodeType !== Node.ELEMENT_NODE) return;
  adaptElementForDark(root);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (SKIP_TAGS.has(node.tagName) || node.classList?.contains("rx-print-root")) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let curr = walker.nextNode();
  while (curr) {
    adaptElementForDark(curr);
    curr = walker.nextNode();
  }
}

export function ThemeModeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem("hospitalThemeMode") || "light",
  );
  const [themePreset, setThemePreset] = useState(
    () => localStorage.getItem("hospitalThemePreset") || "hospital-classic",
  );

  useEffect(() => {
    localStorage.setItem("hospitalThemeMode", themeMode);
    document.documentElement.setAttribute("data-theme", themeMode);
    document.documentElement.style.colorScheme = themeMode;

    if (themeMode !== "dark") {
      restoreAllDarkOverrides();
      return undefined;
    }

    const runPass = () => {
      const mainEl = document.querySelector("main");
      if (mainEl) adaptSubtreeForDark(mainEl);
      document
        .querySelectorAll(".MuiDialog-root, .MuiPopover-root, .MuiMenu-root")
        .forEach((portal) => adaptSubtreeForDark(portal));
    };

    const rafId = requestAnimationFrame(runPass);

    let scheduled = false;
    const pending = new Set();

    const flush = () => {
      scheduled = false;
      const items = Array.from(pending);
      pending.clear();
      for (const item of items) {
        if (item.isConnected) {
          adaptSubtreeForDark(item);
        }
      }
    };

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          for (const added of m.addedNodes) {
            if (added.nodeType === Node.ELEMENT_NODE) {
              const inMain = added.closest?.("main") || added.querySelector?.("main");
              const inPortal = added.classList?.contains("MuiModal-root") || added.closest?.(".MuiModal-root, .MuiPopover-root");
              if (inMain || inPortal) {
                pending.add(added);
              }
            }
          }
        }
      }
      if (!scheduled && pending.size > 0) {
        scheduled = true;
        requestAnimationFrame(flush);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem("hospitalThemePreset", themePreset);
  }, [themePreset]);

  const value = useMemo(
    () => ({
      themeMode,
      setThemeMode,
      themePreset,
      setThemePreset,
    }),
    [themeMode, themePreset],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      {children}
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
