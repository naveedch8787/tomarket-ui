import { useEffect, useState } from "react";
import { Grid, Card, useMediaQuery } from "@mui/material";

import { useUser } from "context/userContext";

import Maps from "google/Map";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import Notifications from "layouts/notifications";
import ChangePasswordModal from "layouts/Modals/ChangePasswordModal.js";
import DistributorInfoCards from "layouts/distributor-dashboard/components/distributorInfoCards";
import SalesHeatMap from "layouts/distributor-dashboard/components/SalesHeatMap";
// import TerritoryHeatMap from "layouts/distributor-dashboard/components/TerritoryHeatMap";
import apiClient from "api-client";
import CustomerAgingCard from "muiComponents/Cards/InfoCards/CustomerAgingCard";
import CustomerPerformanceBubbleChart from "layouts/distributor-sales-rep-dashboard/components/customerPerformanceBubbleChart";
import CustomDateFilter from "components/CustomDateFilter";
import { defaultTimeFrame, Trend } from "helper";
// import BubbleChartCard from "layouts/distributor-dashboard/components/BubbleChartCard";
import FallOffOrSpikeCard from "muiComponents/Cards/InfoCards/FallOffOrSpikeCard";
import { useLoader } from "context/loaderContext";

export const DistributorLandingPage = () => {
  const {
    user: { isSuperAdmin },
    getDistributorId,
    getUserName,
  } = useUser();
  const distributorId = getDistributorId();
  const { showLoader } = useLoader();
  const isSmallScreen = useMediaQuery("(max-width:600px)");
  const userName = getUserName();

  const [updatedMarker, setUpdatedMarker] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customRange, setCustomRange] = useState(defaultTimeFrame);
  const [fallOff, setFallOff] = useState([]);
  const [spikes, setSpikes] = useState([]);

  useEffect(() => {
    fetchDistributorsBuyersLocation();
    fetchTopAgingAccounts();
    fetchSpikesAndFalloffs(Trend.Fall);
    fetchSpikesAndFalloffs(Trend.Spike);
  }, []);

  const fetchDistributorsBuyersLocation = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`distributors/${distributorId}/customers/locations`);
      setUpdatedMarker(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopAgingAccounts = async () => {
    try {
      showLoader(true);
      if (distributorId) {
        const { data } = await apiClient.get(
          `customer-aging/distributor/${distributorId}/top-5-aging-accounts`
        );
        setCustomers(data);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchSpikesAndFalloffs = async (trend) => {
    try {
      showLoader(true);
      const now = new Date();
      const {
        data: { data },
      } = await apiClient.get(`distributors/fall-spike/${distributorId}`, {
        page: 1,
        limit: 5,
        trend,
        sortBy: "totalAmount",
        sortOrder: trend === Trend.Fall ? "ASC" : "DESC",
      });
      trend === Trend.Fall ? setFallOff(data) : setSpikes(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  return (
    <>
      <MDBox display="flex" justifyContent="space-between" p={3}>
        <MDTypography variant="h5" gutterBottom>
          {userName ? `Hello! ${userName}` : ""}
        </MDTypography>
        <CustomDateFilter onChange={setCustomRange} value={customRange} />
      </MDBox>
      <MDBox mb={4}>
        <DistributorInfoCards customRange={customRange} />
      </MDBox>
      <MDBox mb={4}>
        <Grid container spacing={3}>
          {customers?.length > 0 && (
            <Grid item xs={12} md={4}>
              <CustomerAgingCard customers={customers} />
            </Grid>
          )}
          {fallOff?.length > 0 && (
            <Grid item xs={12} md={4}>
              <FallOffOrSpikeCard isFallOff data={fallOff} />
            </Grid>
          )}
          {spikes?.length > 0 && (
            <Grid item xs={12} md={4}>
              <FallOffOrSpikeCard data={spikes} />
            </Grid>
          )}
        </Grid>
      </MDBox>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <MDBox p={2}>
              <Maps
                data={updatedMarker}
                name="Search Customers"
                sourceOption={[]}
                noResultsMessage="No Customer address found."
                distributorAdmin={true}
                distributorId={distributorId}
              />
            </MDBox>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          {!isSmallScreen && <Notifications />}
        </Grid>
        <Grid item xs={12}>
          <SalesHeatMap />
        </Grid>
        {/* {process.env.REACT_APP_ENV !== "PROD" && (
          <Grid item xs={12}>
            <TerritoryHeatMap />
          </Grid>
        )} */}

        {/* <Grid item xs={12}>
          <BubbleChartCard />
        </Grid> */}

        {distributorId && (
          <Grid item xs={12}>
            <CustomerPerformanceBubbleChart isDistributorAdmin />
          </Grid>
        )}
      </Grid>
      {!isSuperAdmin && <ChangePasswordModal />}
    </>
  );
};
