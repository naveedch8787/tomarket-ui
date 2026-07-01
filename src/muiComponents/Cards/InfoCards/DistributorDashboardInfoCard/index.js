import { useNavigate } from "react-router-dom";
import { Card, CardContent, IconButton } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useUser } from "context/userContext";

const normalizeTitle = (text) => {
  let t = text || text?.props?.text;
  return t
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim()
    .toLowerCase();
};

const DistributorDashboardInfoCard = ({
  title,
  value,
  secondaryTitle,
  secondaryValue,
  height = "120px",
  arrow = false,
  redirectId,
}) => {
  const {
    user: {
      user: { is86Fun },
    },
  } = useUser();
  const text = is86Fun ? title?.props?.text : title;
  const navigate = useNavigate();

  const routeMap = {
    "active customers": "/customers",
    "aging accounts": "/customers#AgingReport",
    "back orders": "/back-orders",
    "top sales rep": redirectId?.topRep ? `/sales-rep/${redirectId?.topRep}` : `/sales-rep,`,
    "fall off": "/spikes-and-fall-offs",
    sales: "/orders",
    orders: "/orders",
  };

  const handleNavigate = () => {
    if (!text) return;

    const route = routeMap[normalizeTitle(text)];
    if (route) {
      navigate(route);
    }
  };

  return (
    <Card
      sx={{
        minHeight: height,
        maxHeight: height,
        display: "flex",
        flexDirection: "column",
        minWidth: "100%",
        cursor: "pointer",
      }}
      onClick={handleNavigate}
    >
      <CardContent style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {title && (
          <MDTypography variant="h5" gutterBottom>
            {title}
          </MDTypography>
        )}
        {!arrow && value && (
          <MDTypography variant="h7" component="h5">
            {value}
          </MDTypography>
        )}
        {arrow && value && (
          <MDBox display="flex" alignItems="center">
            <MDTypography
              variant="h7"
              component="h5"
              fontWeight="medium"
              color={arrow === "down" ? "error" : "success"}
            >
              {value}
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
        )}
        {secondaryTitle && (
          <MDTypography mt={1} variant="h5" gutterBottom>
            {secondaryTitle}
          </MDTypography>
        )}
        {secondaryValue && (
          <MDTypography variant="h7" component="h5">
            {secondaryValue}
          </MDTypography>
        )}
      </CardContent>
    </Card>
  );
};

export default DistributorDashboardInfoCard;
