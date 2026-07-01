import { useState } from "react";

import { Card, CardContent } from "@mui/material";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import MDTypography from "components/MDTypography";
import { brandTopCustomersTable } from "layouts/distributor-sales-rep-dashboard/data/brandTopCustomersTable";

const BrandTopCustomers = () => {
  const [customers] = useState(brandTopCustomersTable());

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <MDTypography variant="h4" gutterBottom>
          Top Customers
        </MDTypography>
        <PaginatedDataTable
          name="Top Customers"
          table={customers}
          isSorted={true}
          showTotalEntries={true}
          noEndBorder
          entriesPerPage={false}
          canSearch={false}
        />
      </CardContent>
    </Card>
  );
};

export default BrandTopCustomers;
