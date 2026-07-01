import { Grid } from "@mui/material";
import { useScrollView } from "hooks";
import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Customers from "./customers";
import CustomersAging from "./customersAging";

const DistributorCustomers = () => {
  const { ref, scrollIntoView } = useScrollView();
  const { hash } = useLocation();
  const isAging = hash.replace("#", "") === "AgingReport";
  const [isFetched, setIsFetched] = useState(false);

  useEffect(() => {
    if (isAging && isFetched) {
      scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isFetched, isAging]);
  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Customers renderCustomerData={() => setIsFetched(true)} />
      </Grid>
      <Grid item xs={12}>
        <CustomersAging agingRef={ref} isAging={isAging} />
      </Grid>
    </Grid>
  );
};

export default DistributorCustomers;
