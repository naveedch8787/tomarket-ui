import { Grid, Card } from "@mui/material";
import MDBox from "components/MDBox";
import PaymentDetails from "./components/PaymentDetails";
import PaymentHistoryTable from "./components/PaymentHistoryTable";

const Billing = () => {
  return (
    <MDBox py={3}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={12} lg={12}>
          <Card>
            <PaymentDetails />
            <PaymentHistoryTable />
          </Card>
        </Grid>
      </Grid>
    </MDBox>
  );
};

export default Billing;
