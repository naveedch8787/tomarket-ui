import { useEffect, useState } from "react";
import { Card, Grid } from "@mui/material";

import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";
import CustomerBubbleChart from "layouts/distributor-sales-rep-dashboard/layout/customerDetails/CustomerBubbleChart";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";

import apiClient from "api-client";
import { USERS } from "api-client/endpoints";
import { useUser } from "context/userContext";
import { defaultTimeFrame } from "helper";
import CustomDateFilter from "components/CustomDateFilter";
import { useLoader } from "context/loaderContext";

const CustomerPerformanceBubbleChart = ({ isDistributorAdmin = false }) => {
  const { getAccountId } = useUser();
  const { showLoader } = useLoader();
  const accountId = getAccountId();

  const [customersPerformance, setCustomersPerformance] = useState([]);
  const [selectedSalesRep, setSelectedSalesRep] = useState([]);
  const [salesRepOptions, setSalesRepOptions] = useState([]);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const [isZoomEnabled, setIsZoomEnabled] = useState(false);

  useEffect(() => {
    fetchCustomerReview();
  }, [dateRange, selectedSalesRep]);

  useEffect(() => {
    const fetchSalesReps = async () => {
      try {
        showLoader(true);
        const { data } = await apiClient.get(`${USERS}/${accountId}/sales-rep`);
        const reps = data?.map((rep) => ({
          id: rep?.id,
          name: rep?.userName,
        }));
        setSalesRepOptions(reps);
        setSelectedSalesRep(reps.slice(0, 10).map((rep) => rep.id));
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      } finally {
        showLoader(false);
      }
    };

    if (isDistributorAdmin) fetchSalesReps();
  }, [accountId, isDistributorAdmin]);

  const fetchCustomerReview = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`public/external-orders/customer/performance`, {
        salesRepIds: selectedSalesRep,
        ...dateRange,
      });
      setCustomersPerformance(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSalesRepChange = (value) => {
    setSelectedSalesRep(value);
  };

  return (
    <Grid container spacing={3} mt={2}>
      <Grid item xs={12}>
        <Card sx={{ p: 2 }}>
          <MDBox
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            mb={2}
          >
            <MDTypography variant="h6" gutterBottom>
              Customer Performance:
            </MDTypography>
            <MDBox display="flex" gap={2} flexWrap="wrap">
              <MDBox display="flex" alignItems="center" gap={1}>
                <MDTypography variant="h6" gutterBottom>
                  Date Range:
                </MDTypography>
                <CustomDateFilter value={dateRange} onChange={setDateRange} exclude={["all"]} />
              </MDBox>
              <FormControlLabel
                control={
                  <Switch
                    checked={isZoomEnabled}
                    onChange={(e) => setIsZoomEnabled(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <MDTypography variant="h6" gutterBottom sx={{ mt: "8px" }}>
                    Enable Zoom
                  </MDTypography>
                }
              />
              {isDistributorAdmin && (
                <MDBox display="flex" alignItems="center" gap={1}>
                  <MDTypography width="120px" variant="h6" gutterBottom>
                    Sales Rep:
                  </MDTypography>
                  <Dropdown
                    placeholder="Select Sales Rep"
                    options={salesRepOptions}
                    selected={selectedSalesRep}
                    onChange={handleSalesRepChange}
                    getOptionLabel={(option) => option?.name}
                    multiSelect
                    selectionUnit="Reps"
                  />
                </MDBox>
              )}
            </MDBox>
          </MDBox>
          <CustomerBubbleChart customerData={customersPerformance} isZoomEnabled={isZoomEnabled} />
        </Card>
      </Grid>
    </Grid>
  );
};

export default CustomerPerformanceBubbleChart;
