export const normalizeText = (value = "") =>
  String(value ?? "").trim().toUpperCase();

export const makeItemCode = (name, batch) => {
  const base = `${name || "MED"}${batch || ""}`
    .replace(/[^A-Z0-9]/gi, "")
    .slice(0, 18)
    .toUpperCase();

  return base ? `ITM-${base}` : "ITM-MED";
};

export const findInventoryTarget = ({
  inventory,
  medicineId,
  medicineName,
  batchNo,
  itemCode,
}) => {
  const normalizedBatch = normalizeText(batchNo);
  const normalizedName = normalizeText(medicineName);
  const normalizedItemCode = normalizeText(itemCode);

  return (
    inventory.find((medicine) => {
      const candidateId = String(medicine.id || "");
      const candidateItemCode = normalizeText(medicine.itemCode);
      const candidateName = normalizeText(medicine.medicineName);
      const candidateBatch = normalizeText(medicine.batchNo);

      const sameBatch = candidateName === normalizedName && candidateBatch === normalizedBatch;
      const sameItem = candidateItemCode && normalizedItemCode && candidateItemCode === normalizedItemCode;
      const sameMedicine = candidateId && String(medicineId) && candidateId === String(medicineId);

      return sameBatch || (sameMedicine && sameBatch) || (sameItem && sameBatch) || (sameMedicine && sameItem);
    }) || null
  );
};
