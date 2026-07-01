import React, { useState, useEffect } from "react";
import { startOfDay, endOfDay, format } from "date-fns";
import DatePicker from "react-datepicker";
import TextField from "@mui/material/TextField";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import InputAdornment from "@mui/material/InputAdornment";
import { Box } from "@mui/material";

export default function CustomDatePicker({
  mode = "date",
  label = "Select date",
  placeholder = "MM/dd/yyyy",
  maxDate = new Date(),
  onChange,
  value,
  minDate,
  sx = {},
  ...props
}) {
  const [internalValue, setInternalValue] = useState(() => {
    if (mode === "range" && Array.isArray(value)) {
      return value.map((v) => (v ? new Date(v) : null));
    } else if ((mode === "date" || mode === "month-year") && value) {
      return new Date(value);
    }
    return mode === "range" ? [null, null] : null;
  });

  const handleChange = (val) => {
    setInternalValue(val);
    let formattedVal = val;

    if (mode === "range" && Array.isArray(val)) {
      const [start, end] = val;
      formattedVal = [
        start ? format(startOfDay(start), "yyyy-MM-dd") : null,
        end ? format(endOfDay(end), "yyyy-MM-dd") : null,
      ];
    } else if (mode === "date" && val) {
      formattedVal = format(startOfDay(val), "yyyy-MM-dd");
    } else if (mode === "month-year" && val) {
      formattedVal = format(val, "yyyy-MM");
    }

    if (onChange) onChange(formattedVal);
  };

  const CustomInput = React.forwardRef(({ value, onClick, mode }, ref) => (
    <TextField
      fullWidth
      label={label}
      value={value}
      onClick={onClick}
      inputRef={ref}
      variant="outlined"
      placeholder={placeholder}
      sx={{
        background: "white",
        minWidth: mode === "range" && "220px",
        width: "100%",
        cursor: "pointer",
        borderRadius: "5px",
        ...sx,
      }}
      size="small"
      InputProps={{
        readOnly: true,
        sx: { cursor: "pointer", height: "100%", width: "100%" },
        startAdornment: (
          <InputAdornment position="start">
            <CalendarTodayIcon sx={{ cursor: "pointer" }} />
          </InputAdornment>
        ),
      }}
    />
  ));

  return (
    <Box>
      <DatePicker
        {...props}
        selected={mode === "date" || mode === "month-year" ? internalValue : undefined}
        startDate={mode === "range" ? internalValue?.[0] : undefined}
        endDate={mode === "range" ? internalValue?.[1] : undefined}
        onChange={handleChange}
        selectsRange={mode === "range"}
        showMonthYearPicker={mode === "month-year"}
        dateFormat={mode === "month-year" ? "MMMM yyyy" : "MM/dd/yyyy"}
        maxDate={maxDate}
        minDate={minDate}
        customInput={<CustomInput mode={mode} />}
        placeholderText={placeholder}
        isClearable
      />
    </Box>
  );
}
