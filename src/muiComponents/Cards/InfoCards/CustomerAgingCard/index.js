import { useNavigate } from "react-router-dom";

import { CardContent, Card } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { formatDollarAmount } from "helper";

const CustomerAgingCard = ({ customers = [] }) => {
  const navigate = useNavigate();
  return (
    <Card
      sx={{ height: "100%", cursor: "pointer" }}
      onClick={(e) => {
        e.preventDefault();
        navigate("/customers#AgingReport");
      }}
    >
      <MDTypography pl={2} pt={2} variant="h7" component="h5" gutterBottom>
        Top 5 Aging Accounts
      </MDTypography>
      <CardContent style={{ flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
        {customers?.map((customer, index) => {
          const name = customer?.name || "Unknown";
          const amount = parseFloat(customer?.amount);

          return (
            <MDBox
              sx={{ cursor: "pointer" }}
              key={customer.id || index}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              width="100%"
            >
              <MDTypography variant="caption" color="inherit" fontWeight="regular">
                {name}
              </MDTypography>
              <MDTypography variant="caption" color="inherit" fontWeight="bold">
                {formatDollarAmount(amount)}
              </MDTypography>
            </MDBox>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default CustomerAgingCard;
