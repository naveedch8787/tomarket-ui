import { useState } from "react";
import { IconButton, Menu, MenuItem, Badge } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";

import MDBox from "components/MDBox";
import MDTooltip from "components/MDTooltip";

const FilterDropdown = ({ options = [], onFilterChange, selected = [] }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState(selected);

  const handleClick = (event) => setAnchorEl(event.currentTarget);

  const handleClose = () => setAnchorEl(null);

  const handleFilterSelect = (filterId) => {
    const newSelectedFilters = selectedFilters.includes(filterId)
      ? selectedFilters.filter((id) => id !== filterId)
      : [...selectedFilters, filterId];

    setSelectedFilters(newSelectedFilters);

    if (onFilterChange) {
      onFilterChange(newSelectedFilters);
    }
  };

  const isFilterActive = selectedFilters?.length > 0;

  return (
    <MDBox>
      <Badge color="success" invisible={!isFilterActive} variant="dot">
        <MDTooltip title="Filter by source">
          <IconButton
            onClick={handleClick}
            color={isFilterActive ? "success" : "default"}
            aria-label="filter list"
          >
            <FilterListIcon />
          </IconButton>
        </MDTooltip>
      </Badge>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        {options?.map((option) => (
          <MenuItem
            key={option?.id}
            onClick={() => handleFilterSelect(option?.id)}
            sx={{
              backgroundColor: selectedFilters?.includes(option?.id)
                ? "rgba(0, 0, 0, 0.08)"
                : "transparent",
            }}
          >
            {option?.label}
          </MenuItem>
        ))}
      </Menu>
    </MDBox>
  );
};
export default FilterDropdown;
