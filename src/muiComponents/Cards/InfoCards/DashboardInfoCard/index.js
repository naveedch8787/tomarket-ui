import { Card, CardContent, IconButton } from "@mui/material";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useNavigate } from "react-router-dom";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { useUser } from "context/userContext";

const DashBoardInfoCard = ({ title, value, trend: arrow, name, previousSale, redirectId }) => {
  const navigate = useNavigate();
  const {
    user: { user },
  } = useUser();

  const text = user?.is86Fun ? title?.props?.text?.slice(0, -3) : title;

  const handleTrendUp = () => {
    console.log(`arrow up clicked for ${title}`);
  };

  const handleTrendDown = () => {
    console.log(`arrow down clicked for ${title}`);
  };

  const routeMap = {
    "Top Customer": redirectId?.topBuyer ? `/customers/${redirectId.topBuyer}` : null,
  };

  const handleClick = () => {
    const route = routeMap[text];
    if (route) navigate(route);
  };

  return (
    <Card
      sx={{
        minHeight: "120px",
        display: "flex",
        flexDirection: "column",
        minWidth: "100%",
        cursor: routeMap[text] ? "pointer" : "default",
      }}
      onClick={handleClick}
    >
      <CardContent style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <MDBox display="flex" justifyContent="space-between" alignItems="center">
          {title && <MDTypography gutterBottom>{title}</MDTypography>}
          {arrow && (
            <MDBox>
              <IconButton onClick={handleTrendUp}>
                <ArrowUpwardIcon color="disabled" />
              </IconButton>
              <IconButton onClick={handleTrendDown}>
                <ArrowDownwardIcon color="disabled" />
              </IconButton>
            </MDBox>
          )}
        </MDBox>
        {name && (
          <MDTypography variant="h5" component="h2">
            {name}
          </MDTypography>
        )}
        {value && (
          <MDTypography variant="h7" component="h5">
            {value}
          </MDTypography>
        )}
        {/* <MDTypography fontWeight="light" fontSize="12px">
          Past 90 days
        </MDTypography> */}
        {arrow && (
          <MDBox
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            bgcolor="lightgray"
          >
            <MDBox>
              {title === "Total Monthly Sales" ? (
                <MDTypography fontWeight="regular">Previous Month:</MDTypography>
              ) : (
                <MDTypography fontWeight="regular">Previous Week:</MDTypography>
              )}
            </MDBox>
            <MDBox display="flex" alignItems="center">
              <MDTypography
                variant="h5"
                component="h2"
                fontWeight="medium"
                color={arrow === "down" ? "error" : "success"}
              >
                {arrow === "down" ? previousSale + "%" : "+" + previousSale + "%"}
              </MDTypography>
              {arrow === "down" ? (
                <IconButton sx={{ padding: 0 }}>
                  <ArrowDownwardIcon color="error" />
                </IconButton>
              ) : (
                <IconButton sx={{ padding: 0 }}>
                  <ArrowUpwardIcon color="success" />
                </IconButton>
              )}
            </MDBox>
          </MDBox>
        )}
      </CardContent>
    </Card>
  );
};

export default DashBoardInfoCard;
