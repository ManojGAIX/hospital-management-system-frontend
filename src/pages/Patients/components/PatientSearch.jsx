import React from "react";
import FilterBar from "../../../components/FilterBar";
import { genderOptions } from "../utils/constants";

export default function PatientSearch({
  filters,
  setFilters,
  onClear,
}) {
  const handleChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <FilterBar
      fromDate={filters.fromDate}
      onFromDateChange={(val) => handleChange("fromDate", val)}
      toDate={filters.toDate}
      onToDateChange={(val) => handleChange("toDate", val)}
      selects={[
        {
          label: "GENDER",
          value: filters.gender,
          onChange: (val) => handleChange("gender", val),
          minWidth: 185,
          options: [
            { value: "", label: "All Genders" },
            ...genderOptions.map((gender) => ({
              value: gender,
              label: gender,
            })),
          ],
        },
      ]}
      searchValue={filters.search}
      onSearchChange={(val) => handleChange("search", val)}
      searchPlaceholder="Search Name / Phone / Patient ID / City"
      onReset={onClear}
      onSearch={() => {}}
    />
  );
}
