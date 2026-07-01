import { useUser } from "context/userContext";
import { getDateRange } from "helper";
import { Pagination, defaultTimeFrame } from "helper";

export const useDefaultUserConfigs = () => {
  const { getDefaultConfigs } = useUser();

  const defaults = getDefaultConfigs();

  const defaultEntries = defaults?.entriesPerPage ?? Pagination.DefaultLimit;

  const defaultDateRange =
    defaults && defaults?.timeFilter
      ? defaults?.timeFilter === "custom"
        ? getDateRange(defaults?.timeFilter, defaults?.startDate, defaults?.endDate)
        : getDateRange(defaults?.timeFilter)
      : defaultTimeFrame;

  return {
    defaultEntries,
    defaultDateRange,
  };
};
