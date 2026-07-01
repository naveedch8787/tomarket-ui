import { format } from "date-fns";

import apiClient from "api-client";
import { ADMIN_USER } from "api-client/endpoints";

export const handleImpersonating = async (id) => await apiClient.get(ADMIN_USER, { id });

export const formatLocation = (location) =>
  [
    location?.line1,
    location?.city,
    location?.countrySubDivisionCode,
    location?.postalCode,
    location?.country,
  ]
    .filter(Boolean)
    .join(", ");

export function getLocationObject(place) {
  if (typeof place === "string") return place;

  const defaultResult = {
    city: "",
    country: "",
    line1: "",
    postalCode: "",
    lat: "",
    long: "",
    countrySubDivisionCode: "",
  };

  if (!place || !place.address_components) return defaultResult;

  const getComponent = (type) =>
    place.address_components.find((component) => component.types.includes(type))?.long_name || "";

  const line1 = place.name || "";
  const city = getComponent("locality") || getComponent("sublocality");
  const state = getComponent("administrative_area_level_1");
  const postalCode = getComponent("postal_code");
  const country = getComponent("country");

  return {
    line1,
    city,
    countrySubDivisionCode: state,
    postalCode,
    country,
    lat: place.geometry?.location?.lat(),
    long: place.geometry?.location?.lng(),
  };
}

export const normalizeDate = (date, timestamp = false) => {
  if (!date) return "Not Available";

  if (timestamp) {
    return format(new Date(date), "MMMM d, yyyy, h:mm:ss a");
  }

  const [year, month, day] = date.split("T")[0].split("-");
  return format(new Date(year, month - 1, day), "MMMM d, yyyy");
};

export const extractMentionIds = (text) => {
  const ids = [];
  const regex = /@\[[^\]]+\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    ids.push(Number(match[1]));
  }
  return Array.from(new Set(ids));
};

export const columnSummaryRenderer = (headerText, renderRowContent) => {
  return (rowData, columnData) => {
    if (!Array.isArray(columnData) || columnData.length === 0) {
      return null;
    }

    return [
      { key: "header", content: headerText },
      ...columnData.map((item) => ({
        key: item.id || "row",
        content: renderRowContent(item),
      })),
    ];
  };
};

export const getFallOffSpikeStyling = (isFall, role) => ({
  style: { color: isFall ? "error.main" : "success.main", fontSize: 20 },
  tooltip: isFall
    ? `This ${role} showed a fall-off in sales during this period.`
    : `This ${role} showed a spike in sales during this period.`,
});

export const dateRangeToFileName = (dateRange) => {
  if (dateRange?.startDate && dateRange?.endDate) {
    return `${`${dateRange?.startDate}_to_${dateRange?.endDate}`}.csv`;
  } else return `all_time_data.csv`;
};
