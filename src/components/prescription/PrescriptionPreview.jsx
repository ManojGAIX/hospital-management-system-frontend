import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";
import PrescriptionPrint from "./PrescriptionPrint";

// The id of the dedicated print-only portal node (see prescriptionPrint.css).
const PRINT_ROOT_ID = "rx-print-root";

function ensurePrintRoot() {
  let root = document.getElementById(PRINT_ROOT_ID);
  if (!root) {
    root = document.createElement("div");
    root.id = PRINT_ROOT_ID;
    root.className = "rx-print-root";
    document.body.appendChild(root);
  }
  return root;
}

/**
 * PrescriptionPreview — A4 preview dialog.
 *
 * The preview shows the exact Master-template prescription (same component and
 * props that are printed). When the doctor clicks "Print Prescription", the
 * browser print dialog prints ONLY the #rx-print-root node (via the print CSS),
 * producing a true 210mm x 297mm A4 with no app UI, no margins and the
 * template background intact.
 */
export default function PrescriptionPreview({
  open,
  onClose,
  data,
  title = "Prescription Preview",
}) {
  const [printRoot, setPrintRoot] = useState(null);

  // Stable signature so auto-fit re-measures whenever a different prescription
  // (same medicine count, different content) is opened.
  const contentKey = data
    ? [
        data.visitNumber || "",
        String(data.date || ""),
        (data.items || []).map((i) => i.medicineId || i.medicineName).join("|"),
      ].join("::")
    : "empty";

  const handlePrint = async () => {
    const template = printRoot?.querySelector(".rx-background");

    if (template && !template.complete) {
      await new Promise((resolve) => {
        template.addEventListener("load", resolve, { once: true });
        template.addEventListener("error", resolve, { once: true });
      });
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => window.print());
    });
  };

  useEffect(() => {
    if (open) {
      setPrintRoot(ensurePrintRoot());
      return;
    }

    const root = document.getElementById(PRINT_ROOT_ID);
    if (root) root.remove();
    setPrintRoot(null);
  }, [open]);

  useEffect(
    () => () => {
      const root = document.getElementById(PRINT_ROOT_ID);
      if (root) root.remove();
    },
    [],
  );

  const renderPrintPage = () => {
    if (!printRoot) return null;

    return createPortal(
      <PrescriptionPrint
        key={`print-${contentKey}`}
        patient={data.patient}
        visitNumber={data.visitNumber}
        doctorName={data.doctorName}
        date={data.date}
        items={data.items}
        notes={data.notes}
      />,
      printRoot,
    );
  };

  if (!data) return null;

  const printPage = renderPrintPage();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      className="rx-preview-modal rx-preview-modal no-print"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Stack spacing={0.25}>
          <Typography sx={{ fontWeight: 950, color: "#0f172a" }}>
            {title}
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: "#64748b" }}
          >
            A4 Portrait • 210mm × 297mm • Master prescription template
          </Typography>
        </Stack>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <div className="rx-preview-scroll">
          <PrescriptionPrint
            key={`screen-${contentKey}`}
            patient={data.patient}
            visitNumber={data.visitNumber}
            doctorName={data.doctorName}
            date={data.date}
            items={data.items}
            notes={data.notes}
          />
        </div>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} color="inherit" sx={{ fontWeight: 800 }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          sx={{ fontWeight: 900, textTransform: "none" }}
        >
          Print Prescription
        </Button>
      </DialogActions>

      {/* Print-only render: identical layout, visible only inside @media print */}
      {printPage}
    </Dialog>
  );
}
