import { List, ListItem, ListItemText, Stack } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import ProductionQuantityLimitsIcon from "@mui/icons-material/ProductionQuantityLimits";
import ReceiptIcon from "@mui/icons-material/Receipt";
import { normalizeDate } from "helper";

const BuyerRecentPurchases = ({ buyer, purchases }) => {
  if (!buyer) {
    return null;
  }

  if (!purchases || purchases?.length === 0) {
    return (
      <MDTypography variant="caption" fontWeight="bold" mb={1} ml={2}>
        No recent purchases
      </MDTypography>
    );
  }

  return (
    <MDBox
      sx={{
        borderRadius: "4px",
        marginTop: "10px",
        padding: "10px",
      }}
    >
      <List>
        <ListItem>
          <MDTypography variant="caption" fontWeight="bold" mb={1}>
            Purchases from last week
          </MDTypography>
        </ListItem>

        {purchases?.map((purchase, index) => (
          <ListItem key={index} divider>
            <ListItemText
              mb={2}
              primary={
                <MDTypography variant="caption" fontWeight="bold" color="success">
                  {purchase?.productName}
                </MDTypography>
              }
              secondary={
                <Stack component="span" spacing={1} mb={1}>
                  <Stack component="span" direction="row" alignItems="center" spacing={1}>
                    <ReceiptIcon fontSize="small" color="success" />
                    <MDTypography variant="caption" component="span">
                      {normalizeDate(purchase?.invoiceDate)}
                    </MDTypography>
                  </Stack>

                  <Stack component="span" direction="row" alignItems="center" spacing={1}>
                    <ProductionQuantityLimitsIcon fontSize="small" color="success" />
                    <MDTypography variant="caption" component="span">
                      {purchase?.quantity}
                    </MDTypography>
                  </Stack>
                </Stack>
              }
            />
          </ListItem>
        ))}
      </List>
    </MDBox>
  );
};

export default BuyerRecentPurchases;
