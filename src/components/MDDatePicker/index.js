import React from "react";
import { styled } from "@mui/material";
import MDBox from "components/MDBox";

const StyledDateInput = styled("input")(({ theme, disabled }) => ({
  width: "100%",
  padding: "10px 14px",
  fontSize: "1rem",
  border: "1px solid #c4c4c4",
  borderRadius: "5px",
  outline: "none",
  color: "#333",
  boxSizing: "border-box",
  fontFamily: theme.typography.fontFamily,
  backgroundColor: disabled ? "#f0f2f5" : "transparent",
}));

const StyledLabel = styled("label")(({ theme }) => ({
  position: "absolute",
  top: "-10px",
  left: "12px",
  backgroundColor: "#fff",
  padding: "0 4px",
  fontSize: "0.7rem",
  height: 11,
  zIndex: 1,
  fontFamily: theme.typography.fontFamily,
}));

function MDDatePicker({ label, value, onChange, minDate, maxDate, ...props }) {
  const handleChange = (e) => {
    const rawDate = e.target.value;
    onChange && onChange(rawDate ? rawDate : null);
  };

  return (
    <MDBox position="relative">
      {label && <StyledLabel htmlFor="start-date">{label}</StyledLabel>}
      <StyledDateInput
        id="date"
        type="date"
        value={value ? new Date(value).toISOString().split("T")[0] : ""}
        onChange={handleChange}
        max={maxDate && new Date(maxDate).toISOString().split("T")[0]}
        min={minDate && new Date(minDate).toISOString().split("T")[0]}
        onKeyDown={(e) => e.preventDefault()}
        onPaste={(e) => e.preventDefault()}
        {...props}
      />
    </MDBox>
  );
}

export default MDDatePicker;
