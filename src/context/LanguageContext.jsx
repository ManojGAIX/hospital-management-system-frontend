import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import { translateString } from "../i18n/translations";

const STORAGE_KEY = "hms_language";
const VALID_LANGUAGES = new Set(["en", "kn", "hi"]);

const LanguageContext = createContext({
  language: "en",
  setLanguage: () => {},
  t: (text) => text,
});

// Track original English text so switching en -> kn -> hi -> en is lossless
const originalNodeText = new WeakMap();
const lastAppliedText = new WeakMap();
const originalAttrValues = new WeakMap();
const trackedTextNodes = new Set();
const trackedAttrElements = new Set();

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "TEXTAREA",
  "SVG",
]);

const TRANSLATABLE_ATTRS = ["placeholder", "title", "aria-label"];

function shouldSkipElement(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (
    el.classList?.contains("no-translate") ||
    el.classList?.contains("hms-lang-switcher") ||
    el.classList?.contains("rx-print-root")
  ) {
    return true;
  }
  return false;
}

function isInsideSkippedAncestor(node) {
  let curr = node.parentElement;
  while (curr) {
    if (shouldSkipElement(curr)) return true;
    curr = curr.parentElement;
  }
  return false;
}

function processTextNode(node, language) {
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  if (isInsideSkippedAncestor(node)) return;

  const current = node.nodeValue;
  if (!current || !current.trim()) return;

  if (!originalNodeText.has(node)) {
    originalNodeText.set(node, current);
    trackedTextNodes.add(node);
  } else if (
    lastAppliedText.has(node) &&
    current !== lastAppliedText.get(node)
  ) {
    // React updated this text node's content dynamically
    originalNodeText.set(node, current);
  }

  const original = originalNodeText.get(node);
  const next = translateString(original, language);
  if (next !== current) {
    lastAppliedText.set(node, next);
    node.nodeValue = next;
  } else {
    lastAppliedText.set(node, current);
  }
}

function processElementAttrs(el, language) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
  if (shouldSkipElement(el) || isInsideSkippedAncestor(el)) return;

  let attrMap = originalAttrValues.get(el);
  for (const attr of TRANSLATABLE_ATTRS) {
    if (!el.hasAttribute(attr)) continue;
    const val = el.getAttribute(attr);
    if (!val || !val.trim()) continue;

    if (!attrMap) {
      attrMap = {};
      originalAttrValues.set(el, attrMap);
      trackedAttrElements.add(el);
    }
    if (!(attr in attrMap)) {
      attrMap[attr] = val;
    }

    const translated = translateString(attrMap[attr], language);
    if (translated !== val) {
      el.setAttribute(attr, translated);
    }
  }
}

function translateSubtree(root, language) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root, language);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || shouldSkipElement(root)) return;

  processElementAttrs(root, language);

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        if (node.nodeType === Node.ELEMENT_NODE && shouldSkipElement(node)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    },
  );

  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      processTextNode(current, language);
    } else if (current.nodeType === Node.ELEMENT_NODE) {
      processElementAttrs(current, language);
    }
    current = walker.nextNode();
  }
}

function restoreAllOriginal() {
  for (const node of trackedTextNodes) {
    if (!node.isConnected) {
      trackedTextNodes.delete(node);
      continue;
    }
    const orig = originalNodeText.get(node);
    if (orig !== undefined && node.nodeValue !== orig) {
      node.nodeValue = orig;
    }
    lastAppliedText.delete(node);
  }

  for (const el of trackedAttrElements) {
    if (!el.isConnected) {
      trackedAttrElements.delete(el);
      continue;
    }
    const attrMap = originalAttrValues.get(el);
    if (attrMap) {
      for (const [attr, origVal] of Object.entries(attrMap)) {
        if (el.hasAttribute(attr) && el.getAttribute(attr) !== origVal) {
          el.setAttribute(attr, origVal);
        }
      }
    }
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return VALID_LANGUAGES.has(saved) ? saved : "en";
  });

  const setLanguage = useCallback((nextLang) => {
    if (VALID_LANGUAGES.has(nextLang)) {
      setLanguageState(nextLang);
    }
  }, []);

  const t = useCallback(
    (text) => translateString(text, language),
    [language],
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;

    if (language === "en") {
      restoreAllOriginal();
      return undefined;
    }

    // Initial pass over the entire app + MUI portals
    translateSubtree(document.body, language);

    let scheduled = false;
    const pendingNodes = new Set();

    const flush = () => {
      scheduled = false;
      const nodes = Array.from(pendingNodes);
      pendingNodes.clear();
      for (const node of nodes) {
        if (node.isConnected) {
          translateSubtree(node, language);
        }
      }
    };

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          pendingNodes.add(mutation.target);
        } else if (mutation.type === "childList") {
          for (const added of mutation.addedNodes) {
            pendingNodes.add(added);
          }
        }
      }
      if (!scheduled && pendingNodes.size > 0) {
        scheduled = true;
        requestAnimationFrame(flush);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [language]);

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
