import { Card } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DataTable from "muiComponents/Tables/DataTable";

const SaleLineItemsCard = ({ LineItemsData }) => (
  <Card>
    <MDBox p={3}>
      <MDTypography variant="h5" gutterBottom>
        Line Items
      </MDTypography>
    </MDBox>
    <MDBox>
      <DataTable
        table={LineItemsData}
        showTotalEntries={true}
        isSorted={false}
        noEndBorder
        entriesPerPage={false}
      />
    </MDBox>
  </Card>
);

export default SaleLineItemsCard;
