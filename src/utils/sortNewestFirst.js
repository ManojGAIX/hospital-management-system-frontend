const DEFAULT_DATE_KEYS = [
  "createdAt",
  "created_at",
  "createdDate",
  "created_date",
  "registrationDate",
  "registeredAt",
  "registered_at",
  "date",
  "updatedAt",
  "updated_at",
  "updatedDate",
  "updated_date",
];

const getTimestamp = (item, dateKeys = DEFAULT_DATE_KEYS) => {
  for (const key of dateKeys) {
    const value = item?.[key];
    if (!value) continue;

    const timestamp = new Date(value).getTime();
    if (!Number.isNaN(timestamp)) return timestamp;
  }

  return 0;
};

export const sortNewestFirst = (items = [], dateKeys) =>
  [...items].sort((first, second) => {
    const dateDifference =
      getTimestamp(second, dateKeys) - getTimestamp(first, dateKeys);

    if (dateDifference !== 0) return dateDifference;

    return Number(second?.id || 0) - Number(first?.id || 0);
  });
