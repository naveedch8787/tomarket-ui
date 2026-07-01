import PropTypes from "prop-types";

import Icon from "@mui/material/Icon";
import { IconButton } from "@mui/material";

import MDBox from "components/MDBox";
import { useMaterialUIController } from "context";

const DataTableHeadCell = ({ width, children, sorted, align, disableSortBy, onClick, ...rest }) => {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;

  return (
    <MDBox
      component="th"
      py={1.5}
      px={5}
      sx={({ palette: { light }, borders: { borderWidth } }) => ({
        borderBottom: `${borderWidth[1]} solid ${light.main}`,
      })}
    >
      <MDBox
        {...rest}
        position="relative"
        textAlign={align}
        color={darkMode ? "white" : "secondary"}
        opacity={0.7}
        sx={({ typography: { size, fontWeightBold } }) => ({
          fontSize: size.xxs,
          fontWeight: fontWeightBold,
          textTransform: "uppercase",
          cursor: sorted && "pointer",
          userSelect: sorted && "none",
          maxHeight: "24px",
          lineHeight: "1.2",
        })}
      >
        {children}
        {disableSortBy && sorted && (
          <MDBox
            position="absolute"
            top={0}
            right={align !== "right" ? "2px" : 0}
            left={align === "right" ? "-5px" : "unset"}
            sx={({ typography: { size } }) => ({
              fontSize: size.lg,
            })}
          >
            <MDBox
              position="absolute"
              top={-15}
              color={sorted === "asc" ? "text" : "secondary"}
              opacity={sorted === "asc" ? 1 : 0.5}
              sx={{ fontSize: "1.5rem" }}
            >
              <IconButton onClick={onClick}>
                <Icon>arrow_drop_up</Icon>
              </IconButton>
            </MDBox>
            <MDBox
              position="absolute"
              top={-8}
              color={sorted === "desc" ? "text" : "secondary"}
              opacity={sorted === "desc" ? 1 : 0.5}
              sx={{ fontSize: "1.5rem" }}
            >
              <IconButton onClick={onClick}>
                <Icon>arrow_drop_down</Icon>
              </IconButton>
            </MDBox>
          </MDBox>
        )}
      </MDBox>
    </MDBox>
  );
};

// Setting default values for the props of DataTableHeadCell
DataTableHeadCell.defaultProps = {
  width: "auto",
  sorted: "none",
  align: "left",
};

// Typechecking props for the DataTableHeadCell
DataTableHeadCell.propTypes = {
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  children: PropTypes.node.isRequired,
  sorted: PropTypes.oneOf([false, "none", "asc", "desc"]),
  align: PropTypes.oneOf(["left", "right", "center"]),
};

export default DataTableHeadCell;
