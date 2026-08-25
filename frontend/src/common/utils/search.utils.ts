const NON_FILTER_KEYS = ["page", "limit", "sortOrder"];

export const isSearchApplied = ({
  values,
}: {
  values: Record<string, unknown>;
}): boolean =>
  Object.entries(values).some(([key, value]) => {
    if (NON_FILTER_KEYS.includes(key)) return false;
    if (value === null || value === undefined || value === "") return false;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  });
