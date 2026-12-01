import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  dosageToKannada,
  instructionToKannada,
  quantityToKannada,
  durationToKannada,
} from "../../utils/dosageToKannada";
import { formatIST } from "../../utils/istDateTime";

const TEMPLATE = "/Prescription.jpeg";

// Auto-fit stages: first reduce row padding, then reduce table font size.
const PAD_STEPS = ["rx-pad-normal", "rx-pad-tight", "rx-pad-min"];
const SIZE_STEPS = [
  "rx-size-xl",
  "rx-size-lg",
  "rx-size-md",
  "rx-size-sm",
  "rx-size-xs",
  "rx-size-min",
];

// Few medicines => start at the largest tier so the table uses the blank sheet
// space and the values stay comfortably readable; many medicines => start smaller.
// The auto-fit loop below always steps DOWN until the content fits, so starting
// large is safe and maximizes readability.
function initialSizeFor(count) {
  if (count <= 4) return 0; // XL
  if (count <= 8) return 1; // LG
  if (count <= 12) return 2; // MD
  if (count <= 16) return 3; // SM
  if (count <= 22) return 4; // XS
  return 5; // MIN
}

// Map a medicine-label prefix (TAB/CAP/SYP/...) to a quantity unit name so the
// Kannada quantity phrase (e.g. "10 ಮಾತ್ರೆಗಳು") is produced from entered items.
const LABEL_UNIT = {
  TAB: "Tablets",
  CAP: "Capsules",
  SYP: "Syrup",
  SUSP: "Suspension",
  INJ: "Injection",
  OINT: "Ointment",
  CRM: "Cream",
  GEL: "Gel",
  DRP: "Drops",
  INH: "Inhaler",
  SOLN: "Solution",
  SPR: "Spray",
  LOT: "Lotion",
  PWD: "Powder",
};

function qtyUnitFor(item) {
  if (item.dosageType || item.unit) return item.dosageType || item.unit;
  const prefix = String(item.medicineLabel || "")
    .split(/\s+/)[0]
    .toUpperCase();
  return LABEL_UNIT[prefix] || "";
}

/**
 * One medicine <tr>. Medicine names stay exactly as entered; Kannada is used
 * for dose/quantity/duration/instruction display.
 */
function RxTableRow({ item, index }) {
  const label =
    [item.medicineName, item.strength].filter(Boolean).join(" ") ||
    item.medicineLabel ||
    item.medicineName ||
    "—";
  const dose = dosageToKannada(item.dosage);
  const qty = item.quantity
    ? quantityToKannada(item.quantity, qtyUnitFor(item))
    : "";
  const duration = durationToKannada(item.days || item.duration);
  const instruction = instructionToKannada(item.instructions);

  return (
    <tr>
      <td className="rx-col-no">{index + 1}</td>
      <td className="rx-col-medicine rx-medicine-name">{label}</td>
      <td className="rx-col-dosage">{dose || "—"}</td>
      <td className="rx-col-qty">{qty || "—"}</td>
      <td className="rx-col-duration">{duration || "—"}</td>
      <td className="rx-col-instruction">{instruction || "—"}</td>
    </tr>
  );
}

/**
 * PrescriptionPrint — an exact A4 (210mm x 297mm) page that overlays the
 * dynamic prescription content on the supplied master template. The template
 * is never altered; dynamic medicine details are rendered as a clean table
 * inside the blank central band, clear of the X-ray/graphic zones.
 */
export default function PrescriptionPrint({
  patient,
  visitNumber,
  doctorName,
  date,
  items = [],
  notes = "",
}) {
  const wrapRef = useRef(null);
  const [padStep, setPadStep] = useState(0);
  const [fontStep, setFontStep] = useState(() => initialSizeFor(items.length));
  const [overflow, setOverflow] = useState(false);

  const patientInfo = useMemo(() => {
    const p = patient || {};
    return {
      name: p.name || "—",
      code:
        p.patientCode || (p.id ? `PRN${String(p.id).padStart(4, "0")}` : ""),
      age: p.age != null ? String(p.age) : "",
      gender: p.gender || "",
      phone: p.phone || "",
    };
  }, [patient]);

  // Table auto-fit:
  //   1. reduce row padding (rx-pad-normal -> tight -> min)
  //   2. reduce table font size gradually (rx-size-*)
  // If the smallest combination still overflows, show a warning instead of
  // silently cutting medicine information.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const table = wrap.querySelector(".rx-table");
    const page = wrap.closest(".rx-print-page");
    if (!table || !page) return;

    const fits = () => table.scrollHeight <= wrap.clientHeight + 3;

    const measure = () => {
      PAD_STEPS.forEach((c) => wrap.classList.remove(c));
      SIZE_STEPS.forEach((c) => page.classList.remove(c));

      // Stage 1: keep the initial font, reduce padding only.
      const startFont = Math.min(fontStep, SIZE_STEPS.length - 1);
      page.classList.add(SIZE_STEPS[startFont]);
      for (let p = 0; p < PAD_STEPS.length; p += 1) {
        wrap.classList.add(PAD_STEPS[p]);
        if (fits()) return { font: startFont, pad: p };
        wrap.classList.remove(PAD_STEPS[p]);
      }

      // Stage 2: minimum padding, reduce the font gradually.
      wrap.classList.add(PAD_STEPS[PAD_STEPS.length - 1]);
      for (let s = 0; s < SIZE_STEPS.length; s += 1) {
        SIZE_STEPS.forEach((c) => page.classList.remove(c));
        page.classList.add(SIZE_STEPS[s]);
        if (fits()) return { font: s, pad: PAD_STEPS.length - 1 };
      }

      // Absolute floors (content cannot fit on one A4 page).
      page.classList.add(SIZE_STEPS[SIZE_STEPS.length - 1]);
      return { font: SIZE_STEPS.length - 1, pad: PAD_STEPS.length - 1 };
    };

    const id = requestAnimationFrame(() => {
      PAD_STEPS.forEach((c) => wrap.classList.remove(c));
      SIZE_STEPS.forEach((c) => page.classList.remove(c));
      const { font, pad } = measure();
      // Keep the winning classes applied consistently.
      wrap.classList.add(PAD_STEPS[pad]);
      page.classList.add(SIZE_STEPS[font]);
      setFontStep(font);
      setPadStep(pad);
      setOverflow(!fits());
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  const dateLabel = formatIST(date, false);
  const sizeClass = SIZE_STEPS[Math.min(fontStep, SIZE_STEPS.length - 1)];
  const padClass = PAD_STEPS[Math.min(padStep, PAD_STEPS.length - 1)];

  return (
    <div className={`rx-print-page ${sizeClass}`}>
      {/* MASTER TEMPLATE — unchanged background */}
      <img className="rx-background" src={TEMPLATE} alt="Prescription" />

      {/* Dynamic content overlay */}
      <div className="rx-overlay">
        <div className="rx-patient">
          <div className="rx-patient-main">
            Patient Name: {patientInfo.name}
          </div>
          <div className="rx-patient-sub">
            <div>
              <span>PRN:</span> {patientInfo.code || "—"}
            </div>
            <div>
              <span>Age / Gender:</span>{" "}
              {[patientInfo.age, patientInfo.gender]
                .filter(Boolean)
                .join(" / ") || "—"}
            </div>
            <div>
              <span>Date:</span> {dateLabel}
            </div>
            <div>
              <span>OPD:</span> {visitNumber || "—"}
            </div>
          </div>
        </div>

        <div className="rx-heading">Rx</div>

        {/* Medicine table — kept inside the blank central prescription zone */}
        <div className={`rx-table-wrap ${padClass}`} ref={wrapRef}>
          <table className="rx-table">
            <colgroup>
              <col className="rx-col-no" />
              <col className="rx-col-medicine" />
              <col className="rx-col-dosage" />
              <col className="rx-col-qty" />
              <col className="rx-col-duration" />
              <col className="rx-col-instruction" />
            </colgroup>
            <thead>
              <tr>
                <th className="rx-col-no">#</th>
                <th className="rx-col-medicine">Medicine</th>
                <th className="rx-col-dosage">Dosage</th>
                <th className="rx-col-qty">Quantity</th>
                <th className="rx-col-duration">Duration</th>
                <th className="rx-col-instruction">Instructions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <RxTableRow
                  key={item.key || item.medicineId || i}
                  item={item}
                  index={i}
                />
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="rx-col-empty">
                    —
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {notes && (
          <div className="rx-notes">
            <span className="rx-label">Notes:</span> {notes}
          </div>
        )}
      </div>

      {overflow && (
        <div className="rx-overflow-warning">
          Prescription contains too many medicines to fit on one page.
        </div>
      )}
    </div>
  );
}
