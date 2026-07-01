import { useState, useEffect, useMemo, useRef } from "react";
import { MenuItem, Select, Card, Checkbox, ListItemText, IconButton } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { toast } from "react-toastify";

const DropdownWithIcon = ({
  options = [],
  onChange,
  placeholder = "",
  defaultPlaceholder = false,
  selected = undefined,
  multiSelect = false,
  maxSelections = 10,
  selectionUnit = "items",
}) => {
  const [selectedOption, setSelectedOption] = useState(selected || (multiSelect ? [] : ""));
  const selectRef = useRef(null);

  useEffect(() => {
    if (selected) {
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

  const openDropdown = () => {
    if (selectRef.current) {
      selectRef.current.focus();
      selectRef.current.click();
    }
  };

  return (
    <Card sx={styles.cardStyle}>
      <MDBox sx={styles.mDBoxStyle}>
        <IconButton onClick={openDropdown} sx={styles.iconButton}>
          <CalendarMonthIcon
            // color="rgba(95, 92, 92, 0.54)"
            fontSize="large"
            sx={{
              verticalAlign: "middle",
              position: "relative",
              top: "-10px",
              color: "rgba(81, 79, 79, 0.54)",
            }}
          />
        </IconButton>
      </MDBox>

      <Select
        ref={selectRef}
        value={selectedOption}
        onChange={handleChange}
        fullWidth
        displayEmpty
        variant="filled"
        disableUnderline
        multiple={multiSelect}
        sx={styles.hiddenSelect}
        MenuProps={{
          PaperProps: { style: { maxHeight: 300 } },
        }}
      >
        <MenuItem value="" disabled>
          <MDTypography variant="body2" color="secondary" sx={styles.menuItemStyle}>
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
    boxShadow: 0,
    // borderRadius: 2,
    overflow: "hidden",
    position: "relative",
    background: "transparent",
    cursor: "pointer",
  },
  mDBoxStyle: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    position: "relative",
  },
  iconButton: {
    padding: "6px",
    color: "primary.main",
  },
  typographyStyle: {
    flex: 1,
    paddingLeft: "8px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontWeight: "regular",
  },
  hiddenSelect: {
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    left: 0,
    opacity: 0,
  },
  menuItemStyle: {
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    padding: "6px 16px",
  },
};

export default DropdownWithIcon;
