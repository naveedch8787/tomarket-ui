import { Card, CardContent } from "@mui/material";
import { useNavigate } from "react-router-dom";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { formatDollarAmount } from "helper";

const TopDistributorsCard = ({ title = "", value = [] }) => {
  return (
    <Card
      sx={{
        minHeight: "120px",
        display: "flex",
        flexDirection: "column",
        minWidth: "100%",
      }}
    >
      <CardContent
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          padding: "16px",
        }}
      >
        <MDTypography gutterBottom variant="h7" component="h5">
          {title}
        </MDTypography>

        {value?.length > 0 ? (
          value?.map((item, index) => {
            const name = item?.name || "Unknown";
            const orders = parseFloat(item?.orders) || 0;

            return (
              <MDBox
                key={item.id || index}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                width="100%"
                sx={{ paddingLeft: "8px", paddingRight: "8px" }}
              >
                <MDTypography variant="caption" fontWeight="regular">
                  {name}
                </MDTypography>
                <MDTypography variant="caption" fontWeight="bold">
                  {orders} orders
                </MDTypography>
              </MDBox>
            );
          })
        ) : (
          <MDTypography variant="caption" fontWeight="regular">
            No data available
          </MDTypography>
        )}
      </CardContent>
    </Card>
  );
};

export default TopDistributorsCard;
