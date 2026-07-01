import { useState, useEffect, useMemo } from "react";
import { MenuItem, Select, Card, Checkbox, ListItemText } from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { toast } from "react-toastify";

const Dropdown = ({
  options = [],
  onChange,
  placeholder = "",
  defaultPlaceholder = false,
  selected = undefined,
  multiSelect = false,
  maxSelections = 10,
  selectionUnit = "items",
  sx = {},
  selectSx = {},
  textSx = {},
  menuItemSx = {},
  buttonWidth,
  menuWidth,
}) => {
  const [selectedOption, setSelectedOption] = useState(selected || (multiSelect ? [] : ""));

  useEffect(() => {
    if (selected === "") {
      setSelectedOption("");
    } else if (selected !== undefined) {
      setSelectedOption(multiSelect ? selected : selected || "");
    } else if (defaultPlaceholder === false && selected === undefined) {
      setSelectedOption(multiSelect ? [] : options[0]?.id || "");
    }
  }, [options, selected, multiSelect, defaultPlaceholder]);

  const handleChange = (event) => {
    const value = event.target.value;

    if (multiSelect) {
      if (value?.length > maxSelections) {
        toast.error(`You can select a maximum of ${maxSelections} ${selectionUnit}.`);
        return;
      }
      setSelectedOption(value);
      const selectedOptions = options?.filter((option) => value?.includes(option?.id));
      onChange && onChange(selectedOptions?.map((option) => option?.id));
    } else {
      const matchedOption = options?.find((option) => option?.id === value);
      setSelectedOption(matchedOption?.id);
      onChange && onChange(matchedOption);
    }
  };

  const displaySelectedName = useMemo(() => {
    if (multiSelect) {
      return selectedOption.length === 0 ? placeholder : `${selectedOption.length} selected`;
    } else {
      const x = options?.find((option) => option.id === selectedOption)?.name || placeholder;
      return x;
    }
  }, [options, selectedOption, multiSelect, placeholder]);

  const menuItems = useMemo(() => {
    return options?.map((option) => (
      <MenuItem key={option.id} value={option.id}>
        {multiSelect ? (
          <>
            <Checkbox checked={selectedOption.includes(option.id)} />
            <ListItemText primary={option.name} />
          </>
        ) : (
          <MDTypography variant="body2" color="secondary" sx={styles.menuItemStyle}>
            {option.name}
          </MDTypography>
        )}
      </MenuItem>
    ));
  }, [options, multiSelect, selectedOption]);

  return (
    <Card sx={{ ...styles.cardStyle, width: buttonWidth, ...sx }}>
      <MDBox sx={styles.mDBoxStyle}>
        <MDTypography variant="body2" color="inherit" sx={{ ...styles.typographyStyle, ...textSx }}>
          {displaySelectedName}
        </MDTypography>
        <ArrowDropDownIcon sx={{ position: "absolute", right: "8px" }} />
      </MDBox>

      <Select
        value={selectedOption}
        onChange={handleChange}
        fullWidth
        displayEmpty
        variant="filled"
        disableUnderline
        multiple={multiSelect}
        sx={{ ...styles.selectStyle, ...selectSx }}
        onClick={(e) => e.stopPropagation()}
        MenuProps={{
          PaperProps: {
            sx: {
              width: `${menuWidth || buttonWidth} !important`,
              maxWidth: `${menuWidth || buttonWidth} !important`,
              "& .MuiMenuItem-root": {
                width: "100% !important",
                maxWidth: "100% !important",
                minWidth: "auto !important",
              },
            },
          },
        }}
      >
        <MenuItem value="" disabled>
          <MDTypography
            variant="body2"
            color="secondary"
            sx={{ ...styles.menuItemStyle, ...menuItemSx }}
          >
            {placeholder}
          </MDTypography>
        </MenuItem>
        {menuItems}
      </Select>
    </Card>
  );
};

const styles = {
  cardStyle: {
    width: "100%",
    maxWidth: "250px",
    height: "50px",
    display: "flex",
    alignItems: "center",
    boxShadow: 0.5,
    borderRadius: 2,
    overflow: "hidden",
  },
  mDBoxStyle: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    width: "100%",
    padding: "8px 16px",
    position: "relative",
  },
  typographyStyle: {
    flex: 1,
    paddingRight: "30px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontWeight: "regular",
  },
  selectStyle: {
    width: "100%",
    height: "100%",
    position: "absolute",
    opacity: 0,
    padding: "6px 16px",
  },
  menuItemStyle: {
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontWeight: "regular",
    padding: "6px 16px",
    width: "100% !important",
    maxWidth: "100% !important",
    display: "block",
  },
};

export default Dropdown;
