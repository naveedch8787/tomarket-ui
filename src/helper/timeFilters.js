import {
  startOfQuarter,
  startOfYear,
  format,
  startOfMonth,
  endOfMonth,
  parse,
  subDays,
} from "date-fns";

export const FILTERS = {
  last7days: "7d",
  last30days: "30d",
  quarter: "quarter",
  yearToDate: "ytd",
  custom: "custom",
};

export const TIME_FILTERS = [
  { id: FILTERS.last7days, name: "Last 7 Days" },
  { id: FILTERS.last30days, name: "Last 30 Days" },
  { id: FILTERS.quarter, name: "Current Quarter" },
  { id: FILTERS.yearToDate, name: "Year to Date (YTD)" },
  { id: "custom", name: "Custom Range" },
  { id: "all", name: "All Time" },
];

export const heatmapDateFormatter = ({ period, viewMode, year, monthYearOnly = false }) => {
  const formatDate = (date) => format(date, "yyyy-MM-dd");
  const parsedYear = parseInt(year, 10);
  const now = new Date();

  const startDate = startOfMonth(parse(`${period} ${parsedYear}`, "MMMM yyyy", now));
  const endDate = endOfMonth(startDate);
  if (monthYearOnly) {
    const monthYear = format(startDate, "yyyy-MM");
    return monthYear;
  }
  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    timeFilter: FILTERS.last30days,
  };
};

export const getDateRange = (timeFilter, startDate = null, endDate = null) => {
  const today = new Date();

  const formatDate = (date) => format(date, "yyyy-MM-dd");

  switch (timeFilter) {
    case FILTERS.last7days:
      return {
        startDate: formatDate(subDays(today, 6)),
        endDate: formatDate(today),
        timeFilter,
      };
    case FILTERS.last30days:
      return {
        startDate: formatDate(subDays(today, 29)),
        endDate: formatDate(today),
        timeFilter,
      };
    case FILTERS.quarter:
      return {
        startDate: formatDate(startOfQuarter(today)),
        endDate: formatDate(today),
        timeFilter,
      };
    case FILTERS.yearToDate:
      return {
        startDate: formatDate(startOfYear(today)),
        endDate: formatDate(today),
        timeFilter,
      };
    case FILTERS.custom:
      return { startDate, endDate, timeFilter };
    default:
      return { startDate: null, endDate: null, timeFilter };
  }
};

export const defaultTimeFrame = getDateRange(FILTERS.last7days);
