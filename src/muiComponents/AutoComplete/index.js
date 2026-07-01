import React from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { useTheme } from "@mui/material";
import MDTypography from "components/MDTypography";

const LinkAutocompleteField = ({
  value,
  onChange,
  data = [],
  label,
  error = false,
  helperText = "",
}) => {
  const theme = useTheme();
  const options = data.map((item) => item.name);

  const PRIMARY_COLOR = "#cb0c9f";
  const PRIMARY_HOVER = "#a00a7f";
  const BORDER_COLOR = "#d2d6da";
  const TEXT_COLOR = "#7b809a";
  const BORDER_RADIUS = "0.5rem";

  return (
    <Autocomplete
      freeSolo
      options={options}
      value={value || ""}
      onInputChange={(event, newInputValue) => onChange(newInputValue)}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          variant="outlined"
          fullWidth
          error={error}
          helperText={helperText}
          InputProps={{
            ...params.InputProps,
            style: {
              backgroundColor: "white",
            },
          }}
          inputProps={{
            ...params.inputProps,
            style: {
              backgroundColor: "transparent",
              padding: "0.75rem",
            },
          }}
          sx={{
            backgroundColor: "white !important",

            "& .MuiOutlinedInput-root": {
              borderRadius: BORDER_RADIUS,
              backgroundColor: "white !important",
              fontFamily: theme.typography.fontFamily,
              fontSize: "0.875rem",
              "& fieldset": {
                borderColor: error ? theme.palette.error.main : BORDER_COLOR,
              },
              "&:hover fieldset": {
                borderColor: error ? theme.palette.error.main : PRIMARY_COLOR,
              },
              "&.Mui-focused fieldset": {
                borderColor: error ? theme.palette.error.main : PRIMARY_COLOR,
                boxShadow: `0 0 0 2px rgba(203, 12, 159, 0.2)`,
              },
            },
            "& input": {
              backgroundColor: "transparent !important",
            },
            "& .MuiInputBase-input": {
              backgroundColor: "transparent !important",
            },
            "& .MuiOutlinedInput-input": {
              backgroundColor: "transparent !important",
            },
            "& .MuiAutocomplete-input": {
              backgroundColor: "transparent !important",
            },
            "& .MuiInputBase-inputAdornedEnd": {
              backgroundColor: "transparent !important",
            },
            "& .MuiInputLabel-root": {
              fontSize: "0.875rem",
              color: TEXT_COLOR,
              "&.Mui-focused": {
                color: PRIMARY_COLOR,
              },
            },
            "& .MuiFormHelperText-root": {
              marginLeft: 0,
              fontSize: "0.75rem",
              color: error ? theme.palette.error.main : TEXT_COLOR,
            },
          }}
        />
      )}
      renderOption={(props, option) => (
        <li {...props}>
          <MDTypography variant="body2" color="text">
            {option}
          </MDTypography>
        </li>
      )}
      ListboxProps={{
        sx: {
          backgroundColor: "white",
          boxShadow: theme.shadows[3],
          maxHeight: 200,
          overflowY: "auto",
          "&::-webkit-scrollbar": {
            width: "8px",
          },
          "&::-webkit-scrollbar-track": {
            background: "#f1f1f1",
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: PRIMARY_COLOR,
            borderRadius: "4px",
            "&:hover": {
              backgroundColor: PRIMARY_HOVER,
            },
          },
        },
      }}
      sx={{
        width: "100%",
        "& .MuiAutocomplete-inputRoot": {
          padding: "0 !important",
          backgroundColor: "white !important",
        },
      }}
    />
  );
};

export default LinkAutocompleteField;
