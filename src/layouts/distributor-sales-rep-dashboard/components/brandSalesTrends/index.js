import { useState } from "react";

import { Card, CardContent } from "@mui/material";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import MDTypography from "components/MDTypography";
import { brandSalesTrendsTable } from "layouts/distributor-sales-rep-dashboard/data/brandSalesTrendsTable";

const BrandSalesTrends = () => {
  const [salesTrends] = useState(brandSalesTrendsTable());

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <MDTypography variant="h4" gutterBottom>
          Sales Trends
        </MDTypography>
        <PaginatedDataTable
          name="Sales Trends"
          table={salesTrends}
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

export default BrandSalesTrends;
