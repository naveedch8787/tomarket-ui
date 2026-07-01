import SalesRepProfile from "layouts/distributor-dashboard/components/salesRepProfile";
import Customers from "layouts/distributor-sales-rep-dashboard/layout/customers/customers";
import CustomersAging from "layouts/distributor-sales-rep-dashboard/layout/customers/customersAging";
import SalesRepBackOrders from "layouts/distributor-sales-rep-dashboard/layout/back-orders";
import SalesRepSpikesAndFallOffs from "layouts/distributor-sales-rep-dashboard/layout/spikes-and-fall-offs";
import SalesRepExternalOrders from "layouts/distributor-sales-rep-dashboard/layout/external-orders";
import SalesRepProducts from "layouts/distributor-sales-rep-dashboard/layout/products";
import SalesRepsBrands from "layouts/distributor-dashboard/components/salesRepsBrands";

import { heatmapDateFormatter } from "helper";
import { useLocation } from "react-router-dom";

import { Grid } from "@mui/material";

const SalesRepDetail = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const period = searchParams.get("period");
  const year = searchParams.get("year");

  const dateRange = period && year ? heatmapDateFormatter({ period, year }) : undefined;

  const heatMapSpikesAndFallOffsDate =
    period && year ? heatmapDateFormatter({ period, year, monthYearOnly: true }) : undefined;

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <SalesRepProfile heatMapDateRange={dateRange} />
      </Grid>
      <Grid item xs={12}>
        <Customers heatMapDateRange={dateRange} />
      </Grid>
      <Grid item xs={12}>
        <CustomersAging />
      </Grid>
      <Grid item xs={12}>
        <SalesRepBackOrders expandable={false} />
      </Grid>
      <Grid item xs={12}>
        <SalesRepSpikesAndFallOffs heatMapMonthYear={heatMapSpikesAndFallOffsDate} />
      </Grid>
      <Grid item xs={12}>
        <SalesRepExternalOrders expandable={false} />
      </Grid>
      <Grid item xs={12}>
        <SalesRepProducts expandable={false} />
      </Grid>
      <Grid item xs={12}>
        <SalesRepsBrands heatMapDateRange={dateRange} />
      </Grid>
    </Grid>
  );
};

export default SalesRepDetail;
