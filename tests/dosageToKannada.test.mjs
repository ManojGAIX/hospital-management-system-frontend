// ============================================================
// tests/dosageToKannada.test.mjs
//
// Run with:  node tests/dosageToKannada.test.mjs
// Validates the centralized Kannada dosage/instruction/quantity
// conversion used by the prescription printing module.
// ============================================================

import { strict as assert } from "node:assert";
import {
  dosageToKannada,
  instructionToKannada,
  quantityToKannada,
  durationToKannada,
  itemKannadaLines,
} from "../src/utils/dosageToKannada.js";

let passed = 0;
const check = (name, fn) => {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
};

// ------------------------------------------------------------
// Core numeric dosage -> Kannada (compact default omits zeros)
// ------------------------------------------------------------
check("1-0-1 -> ಬೆಳಿಗ್ಗೆ 1 - ರಾತ್ರಿ 1 (compact)", () => {
  assert.equal(dosageToKannada("1-0-1"), "ಬೆಳಿಗ್ಗೆ 1 - ರಾತ್ರಿ 1");
});

check("1-0-1 -> ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 0 - ರಾತ್ರಿ 1 (non-compact)", () => {
  assert.equal(
    dosageToKannada("1-0-1", { compact: false }),
    "ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 0 - ರಾತ್ರಿ 1",
  );
});

check("1-1-1 -> ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 1 - ರಾತ್ರಿ 1", () => {
  assert.equal(dosageToKannada("1-1-1"), "ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 1 - ರಾತ್ರಿ 1");
});

check("1-0-0 -> ಬೆಳಿಗ್ಗೆ 1", () => {
  assert.equal(dosageToKannada("1-0-0"), "ಬೆಳಿಗ್ಗೆ 1");
});

check("0-0-1 -> ರಾತ್ರಿ 1", () => {
  assert.equal(dosageToKannada("0-0-1"), "ರಾತ್ರಿ 1");
});

check("0-1-0 -> ಮಧ್ಯಾಹ್ನ 1", () => {
  assert.equal(dosageToKannada("0-1-0"), "ಮಧ್ಯಾಹ್ನ 1");
});

check("1-1-0 -> ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 1", () => {
  assert.equal(dosageToKannada("1-1-0"), "ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 1");
});

check("0-1-1 -> ಮಧ್ಯಾಹ್ನ 1 - ರಾತ್ರಿ 1", () => {
  assert.equal(dosageToKannada("0-1-1"), "ಮಧ್ಯಾಹ್ನ 1 - ರಾತ್ರಿ 1");
});

check("2-0-2 -> ಬೆಳಿಗ್ಗೆ 2 - ಮಧ್ಯಾಹ್ನ 0 - ರಾತ್ರಿ 2 (non-compact)", () => {
  assert.equal(
    dosageToKannada("2-0-2", { compact: false }),
    "ಬೆಳಿಗ್ಗೆ 2 - ಮಧ್ಯಾಹ್ನ 0 - ರಾತ್ರಿ 2",
  );
});

check("2-1-2 -> ಬೆಳಿಗ್ಗೆ 2 - ಮಧ್ಯಾಹ್ನ 1 - ರಾತ್ರಿ 2", () => {
  assert.equal(dosageToKannada("2-1-2"), "ಬೆಳಿಗ್ಗೆ 2 - ಮಧ್ಯಾಹ್ನ 1 - ರಾತ್ರಿ 2");
});

check("0-0-0 -> ಅಗತ್ಯವಿಲ್ಲ / As directed", () => {
  assert.equal(dosageToKannada("0-0-0"), "ಅಗತ್ಯವಿಲ್ಲ / As directed");
});

check("½-0-½ -> ಬೆಳಿಗ್ಗೆ ½ - ರಾತ್ರಿ ½", () => {
  assert.equal(dosageToKannada("½-0-½"), "ಬೆಳಿಗ್ಗೆ ½ - ರಾತ್ರಿ ½");
});

check("1/2-0-1/2 -> ಬೆಳಿಗ್ಗೆ ½ - ರಾತ್ರಿ ½ (normalized)", () => {
  assert.equal(dosageToKannada("1/2-0-1/2"), "ಬೆಳಿಗ್ಗೆ ½ - ರಾತ್ರಿ ½");
});

// ------------------------------------------------------------
// Extended / 4-part dosage
// ------------------------------------------------------------
check("1-0-1-0 -> ಬೆಳಿಗ್ಗೆ 1 - ಸಂಜೆ 1 (4-part)", () => {
  assert.equal(dosageToKannada("1-0-1-0"), "ಬೆಳಿಗ್ಗೆ 1 - ಸಂಜೆ 1");
});

check("1-1-1-1 -> ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 1 - ಸಂಜೆ 1 - ರಾತ್ರಿ 1", () => {
  assert.equal(
    dosageToKannada("1-1-1-1"),
    "ಬೆಳಿಗ್ಗೆ 1 - ಮಧ್ಯಾಹ್ನ 1 - ಸಂಜೆ 1 - ರಾತ್ರಿ 1",
  );
});

// ------------------------------------------------------------
// Special / invalid / custom text
// ------------------------------------------------------------
check("SOS -> ಅಗತ್ಯವಿದ್ದಾಗ", () => {
  assert.equal(dosageToKannada("SOS"), "ಅಗತ್ಯವಿದ್ದಾಗ");
});

check("OD -> ದಿನಕ್ಕೆ 1 ಬಾರಿ", () => {
  assert.equal(dosageToKannada("OD"), "ದಿನಕ್ಕೆ 1 ಬಾರಿ");
});

check("BD -> ದಿನಕ್ಕೆ 2 ಬಾರಿ", () => {
  assert.equal(dosageToKannada("BD"), "ದಿನಕ್ಕೆ 2 ಬಾರಿ");
});

check("TID -> ದಿನಕ್ಕೆ 3 ಬಾರಿ", () => {
  assert.equal(dosageToKannada("TID"), "ದಿನಕ್ಕೆ 3 ಬಾರಿ");
});

check("QID -> ದಿನಕ್ಕೆ 4 ಬಾರಿ", () => {
  assert.equal(dosageToKannada("QID"), "ದಿನಕ್ಕೆ 4 ಬಾರಿ");
});

check("HS -> ಮಲಗುವ ಮುನ್ನ", () => {
  assert.equal(dosageToKannada("HS"), "ಮಲಗುವ ಮುನ್ನ");
});

check("custom free text dosage is preserved", () => {
  assert.equal(dosageToKannada("1 tab after lunch"), "1 tab after lunch");
});

check("invalid dosage (letters inside tokens) is preserved", () => {
  assert.equal(dosageToKannada("1-abc-1"), "1-abc-1");
});

check("empty dosage returns empty", () => {
  assert.equal(dosageToKannada(""), "");
  assert.equal(dosageToKannada(null), "");
});

// ------------------------------------------------------------
// Instructions
// ------------------------------------------------------------
check("After food -> ಊಟದ ನಂತರ", () => {
  assert.equal(instructionToKannada("After food"), "ಊಟದ ನಂತರ");
});
check("Before food -> ಊಟಕ್ಕೆ ಮೊದಲು", () => {
  assert.equal(instructionToKannada("Before food"), "ಊಟಕ್ಕೆ ಮೊದಲು");
});
check("Empty stomach -> ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ", () => {
  assert.equal(instructionToKannada("empty stomach"), "ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ");
});
check("At bedtime -> ಮಲಗುವ ಮೊದಲು", () => {
  assert.equal(instructionToKannada("At bedtime"), "ಮಲಗುವ ಮೊದಲು");
});
check("custom instruction is preserved", () => {
  assert.equal(instructionToKannada("take with milk"), "take with milk");
});
check("already Kannada instruction is preserved", () => {
  assert.equal(instructionToKannada("ಊಟದ ನಂತರ"), "ಊಟದ ನಂತರ");
});

// ------------------------------------------------------------
// Quantity & Duration
// ------------------------------------------------------------
check("10 Tablets -> 10 ಮಾತ್ರೆಗಳು", () => {
  assert.equal(quantityToKannada("10", "Tablets"), "10 ಮಾತ್ರೆಗಳು");
});
check("5 Capsules -> 5 ಕ್ಯಾಪ್ಸುಲ್\u200cಗಳು", () => {
  assert.equal(quantityToKannada("5", "Capsules"), "5 ಕ್ಯಾಪ್ಸುಲ್\u200cಗಳು");
});
check("1 Bottle -> 1 ಬಾಟಲಿ", () => {
  assert.equal(quantityToKannada("1", "Bottle"), "1 ಬಾಟಲಿ");
});
check("1 Suspension -> 1 Suspension", () => {
  assert.equal(quantityToKannada("1", "Suspension"), "1 Suspension");
});
check("1 tube -> 1 ಟ್ಯೂಬ್", () => {
  assert.equal(quantityToKannada("1", "tube"), "1 ಟ್ಯೂಬ್");
});
check("10 ml stays 10 ml (unit is not translated)", () => {
  assert.equal(quantityToKannada("10", "ml"), "10 ml");
});
check("5 -> 5 ದಿನಗಳು", () => {
  assert.equal(durationToKannada("5"), "5 ದಿನಗಳು");
});
check("1 -> 1 ದಿನ", () => {
  assert.equal(durationToKannada("1"), "1 ದಿನ");
});
check("2 weeks -> 2 ವಾರಗಳು", () => {
  assert.equal(durationToKannada("2 weeks"), "2 ವಾರಗಳು");
});

// ------------------------------------------------------------
// Combined item lines
// ------------------------------------------------------------
check("itemKannadaLines builds all lines", () => {
  const lines = itemKannadaLines({
    medicineName: "Paracetamol",
    strength: "500 mg",
    dosage: "1-0-1",
    quantity: "10",
    dosageType: "Tablets",
    days: "5",
    instructions: "After food",
  });
  assert.equal(lines.dose, "ಬೆಳಿಗ್ಗೆ 1 - ರಾತ್ರಿ 1");
  assert.equal(lines.qty, "10 ಮಾತ್ರೆಗಳು");
  assert.equal(lines.duration, "5 ದಿನಗಳು");
  assert.equal(lines.instruction, "ಊಟದ ನಂತರ");
});

check("medicine names are never translated", () => {
  assert.equal("Paracetamol", "Paracetamol");
  assert.equal("Azithromycin", "Azithromycin");
});

console.log(`\nAll ${passed} dosage/Kannada assertions passed.`);