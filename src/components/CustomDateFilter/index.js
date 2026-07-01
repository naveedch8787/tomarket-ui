import { useMemo, useState } from "react";
import CustomDatePicker from "components/CustomDatePicker";
import MDBox from "components/MDBox";
import { TIME_FILTERS, getDateRange, defaultTimeFrame } from "helper";
import DropdownWithIcon from "components/DropdownWithIcon";
import MDTypography from "components/MDTypography";

export default function CustomDateFilter({
  value = defaultTimeFrame,
  onChange,
  exclude = [],
  sx = {},
}) {
  const { timeFilter: initialFilter, startDate, endDate } = value;
  const [timeFilter, setTimeFilter] = useState(initialFilter);
  const [customRange, setCustomRange] = useState(
    initialFilter === "custom" ? [startDate, endDate] : [null, null]
  );

  const resolvedRange = useMemo(() => {
    if (timeFilter === "custom") return null;
    return getDateRange(timeFilter);
  }, [timeFilter]);

  const handleChangeRange = (range) => {
    setCustomRange(range);
    const [start, end] = range;
    if ((start && end) || (start === null && end === null)) {
      onChange?.({ startDate: start, endDate: end, timeFilter: "custom" });
    }
  };

  const handleChangeTimeFilter = (filter) => {
    setTimeFilter(filter);
    if (filter !== "custom") {
      setCustomRange([null, null]);
      onChange?.(getDateRange(filter));
    }
  };

  return (
    <MDBox display="flex" alignItems="center" justifyContent="space-between" sx={{ ...sx }}>
      <DropdownWithIcon
        options={TIME_FILTERS.filter((item) => !exclude.includes(item.id))}
        selected={timeFilter}
        onChange={(option) => handleChangeTimeFilter(option.id)}
        placeholder="Select time period"
      />

      {timeFilter !== "custom" && timeFilter !== "all" && resolvedRange && (
        <MDTypography
          variant="h6"
          sx={{ whiteSpace: "nowrap" }}
          gutterBottom
          fontWeight="regular"
          color="text"
        >
          {new Date(resolvedRange.startDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}{" "}
          –{" "}
          {new Date(resolvedRange.endDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </MDTypography>
      )}
      {timeFilter == "all" && (
        <MDTypography
          variant="h6"
          sx={{ whiteSpace: "nowrap" }}
          fontWeight="regular"
          color="text"
          gutterBottom
        >
          All Time
        </MDTypography>
      )}

      {timeFilter === "custom" && (
        <CustomDatePicker
          mode="range"
          label="Select custom range"
          value={customRange}
          onChange={handleChangeRange}
          sx={{ height: "50px" }}
        />
      )}
    </MDBox>
  );
}
