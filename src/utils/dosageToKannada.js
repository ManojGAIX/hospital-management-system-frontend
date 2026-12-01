// ============================================================
// dosageToKannada.js — centralized Kannada display utilities for
// the prescription printing module.
//
//   dosageToKannada("1-0-1")         -> "ಬೆಳಿಗ್ಗೆ 1 - ರಾತ್ರಿ 1"   (compact, default)
//   dosageToKannada("1-0-1", {compact:false})
//                                    -> "ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 0 - ರಾತ್ರಿ 1"
//   instructionToKannada("After food") -> "ಊಟದ ನಂತರ"
//   quantityToKannada(10, "Tablets")   -> "10 ಮಾತ್ರೆಗಳು"
//   durationToKannada(5)               -> "5 ದಿನಗಳು"
//
// Medicine names are never translated. Custom / unknown text is
// preserved exactly as the doctor entered it.
// ============================================================

const DOSAGE_LABELS = {
  2: ["ಬೆಳಿಗ್ಗೆ", "ರಾತ್ರಿ"],
  3: ["ಬೆಳಿಗ್ಗೆ", "ಮಧ್ಯಾಹ್ನ", "ರಾತ್ರಿ"],
  4: ["ಬೆಳಿಗ್ಗೆ", "ಮಧ್ಯಾಹ್ನ", "ಸಂಜೆ", "ರಾತ್ರಿ"],
};

const ZERO_LIKE = new Set(["0", "0.0", "", "zero", "none"]);
const FRACTION_PATTERN = /^(½|½|1\/2|¾|1\/4|3\/4|\d+(\.\d+)?|\.\d+)$/;

const isNumericToken = (s) => {
  const t = String(s || "").trim();
  if (!t) return true;
  return FRACTION_PATTERN.test(t);
};

const isRawText = (dosage) => /[a-zA-Z\u0C80-\u0CFF]/.test(String(dosage || ""));

function toTextToken(token) {
  let t = String(token || "").trim();
  if (t === "1/2") t = "½";
  if (t === "½") t = "½";
  return t;
}

/**
 * Convert a numeric morning/noon/night dosage string to Kannada.
 * Supports "1-0-1", "1-1-1", "1-0-0", "0-0-1", "2-0-2", "1-0-1-0",
 * "1-1-1-1", "½-0-½", "1/2-0-1/2", "SOS", and custom text.
 * @param {{compact?: boolean}} options compact=true omits zero slots.
 */
export function dosageToKannada(dosage, { compact = true } = {}) {
  const raw = String(dosage || "").trim();
  if (!raw) return "";

  if (/^sos$/i.test(raw)) return "ಅಗತ್ಯವಿದ್ದಾಗ";
  if (/^(as directed|as advised|od|bd|tid|qid|hs|prn|stat)$/i.test(raw)) {
    const map = {
      od: "ದಿನಕ್ಕೆ 1 ಬಾರಿ",
      bd: "ದಿನಕ್ಕೆ 2 ಬಾರಿ",
      tid: "ದಿನಕ್ಕೆ 3 ಬಾರಿ",
      qid: "ದಿನಕ್ಕೆ 4 ಬಾರಿ",
      hs: "ಮಲಗುವ ಮುನ್ನ",
      prn: "ಅಗತ್ಯವಿದ್ದಾಗ",
      stat: "ಈಗಿನಿಂದಲೇ",
    };
    return map[raw.toLowerCase()] || "ವೈದ್ಯರ ಸಲಹೆಯಂತೆ";
  }

  // Already Kannada or free text, keep it exactly.
  if (isRawText(raw) || !raw.includes("-")) return raw;

  const parts = raw.split("-").map((p) => p.trim());
  if (!parts.length || !parts.every(isNumericToken)) return raw;

  const count = parts.length;
  const labels = DOSAGE_LABELS[count] || DOSAGE_LABELS[3];

  const rendered = parts.map((token, i) => {
    if (compact && ZERO_LIKE.has(String(token || "").trim())) return null;
    const value = toTextToken(token);
    if (compact && String(value || "").trim() === "0") return null;
    return `${labels[i]} ${value}`;
  });

  const nonEmpty = rendered.filter(Boolean);
  if (nonEmpty.length === 0) return "ಅಗತ್ಯವಿಲ್ಲ / As directed";
  return nonEmpty.join(" - ");
}

// ------------------------------------------------------------------
// Instructions (English -> Kannada only for common phrases)
// ------------------------------------------------------------------

const INSTRUCTION_MAP = [
  [/after food|after meals|after meal/i, "ಊಟದ ನಂತರ"],
  [/before food|before meals|before meal/i, "ಊಟಕ್ಕೆ ಮೊದಲು"],
  [/after breakfast/i, "ಉಪಾಹಾರದ ನಂತರ"],
  [/before breakfast/i, "ಉಪಾಹಾರಕ್ಕೆ ಮೊದಲು"],
  [/at bed ?time|bedtime|at night/i, "ಮಲಗುವ ಮೊದಲು"],
  [/with water/i, "ನೀರಿನೊಂದಿಗೆ"],
  [/empty stomach|on empty stomach/i, "ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ"],
  [/as directed|as advised by doctor|as advised/i, "ವೈದ್ಯರ ಸಲಹೆಯಂತೆ"],
  [/once a day/i, "ದಿನಕ್ಕೆ ಒಮ್ಮೆ"],
  [/twice a day/i, "ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ"],
  [/thrice a day/i, "ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ"],
];

/** Convert a common English instruction to Kannada; unknown is preserved. */
export function instructionToKannada(instruction) {
  const raw = String(instruction || "").trim();
  if (!raw) return "";
  if (/[\u0C80-\u0CFF]/.test(raw)) return raw;
  for (const [pattern, kn] of INSTRUCTION_MAP) {
    if (pattern.test(raw)) return kn;
  }
  return raw;
}

// ------------------------------------------------------------------
// Quantity (unit -> Kannada) — medicine names are never translated.
// ------------------------------------------------------------------

const QUANTITY_UNITS = {
  tablet: "ಮಾತ್ರೆಗಳು",
  tablets: "ಮಾತ್ರೆಗಳು",
  tab: "ಮಾತ್ರೆಗಳು",
  tabs: "ಮಾತ್ರೆಗಳು",
  capsule: "ಕ್ಯಾಪ್ಸುಲ್‌ಗಳು",
  capsules: "ಕ್ಯಾಪ್ಸುಲ್‌ಗಳು",
  cap: "ಕ್ಯಾಪ್ಸುಲ್‌ಗಳು",
  caps: "ಕ್ಯಾಪ್ಸುಲ್‌ಗಳು",
  bottle: "ಬಾಟಲಿ",
  bottles: "ಬಾಟಲಿಗಳು",
  syrup: "ಸಿರಪ್",
  syrups: "ಸಿರಪ್",
  suspension: "Suspension",
  suspensions: "Suspension",
  tube: "ಟ್ಯೂಬ್",
  tubes: "ಟ್ಯೂಬ್",
  drop: "ಹನಿಗಳು",
  drops: "ಹನಿಗಳು",
  injection: "ಚುಚ್ಚುಮದ್ದು",
  injections: "ಚುಚ್ಚುಮದ್ದು",
  inj: "ಚುಚ್ಚುಮದ್ದು",
  ointment: "ಮುಲಾಮು",
  ointments: "ಮುಲಾಮು",
  sachet: "ಸ್ಯಾಚೆಟ್‌ಗಳು",
  sachets: "ಸ್ಯಾಚೆಟ್‌ಗಳು",
  puff: "ಪಫ್‌ಗಳು",
  puffs: "ಪಫ್‌ಗಳು",
  ml: "ml",
  mg: "mg",
  gm: "gm",
  g: "g",
  mcg: "mcg",
};

/** Convert a quantity + unit to Kannada (e.g. 10 Tablets -> 10 ಮಾತ್ರೆಗಳು). */
export function quantityToKannada(quantity, unit) {
  const qty = String(quantity ?? "").trim();
  const unitRaw = String(unit || "").trim();
  if (!qty) return "";
  const normalized = unitRaw.toLowerCase().replace(/\.$/, "");
  const kn = QUANTITY_UNITS[normalized] || QUANTITY_UNITS[`${normalized}s`] || unitRaw;
  return kn ? `${qty} ${kn}`.trim() : qty;
}

// ------------------------------------------------------------------
// Duration (days -> Kannada)
// ------------------------------------------------------------------

/** Convert days / duration text to Kannada (e.g. 5 -> 5 ದಿನಗಳು). */
export function durationToKannada(duration) {
  const raw = String(duration ?? "").trim();
  if (!raw) return "";
  if (/[\u0C80-\u0CFF]/.test(raw)) return raw;

  const match = raw.match(/^(\d+)\s*(day|days|d|week|weeks|month|months)?$/i);
  if (!match) return raw;

  const num = Number(match[1]);
  const unit = (match[2] || "days").toLowerCase();

  if (unit.startsWith("w")) return `${num} ವಾರಗಳು`;
  if (unit.startsWith("mo")) return `${num} ತಿಂಗಳುಗಳು`;
  if (num === 1) return "1 ದಿನ";
  return `${num} ದಿನಗಳು`;
}

/**
 * Combine an item's dose/qty/duration/instruction into a compact Kannada
 * line set used by the print overlay.
 */
export function itemKannadaLines(item = {}) {
  return {
    dose: dosageToKannada(item.dosage),
    qty: quantityToKannada(item.quantity, item.dosageType || item.unit),
    duration: durationToKannada(item.days || item.duration),
    instruction: instructionToKannada(item.instructions),
    route: String(item.route || "").trim(),
  };
}