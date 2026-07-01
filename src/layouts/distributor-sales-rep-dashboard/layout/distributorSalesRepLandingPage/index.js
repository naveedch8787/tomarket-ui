import { useEffect, useState } from "react";
import { Grid, Card, useMediaQuery } from "@mui/material";

import { useUser } from "context/userContext";
import Notifications from "layouts/notifications";
import MDBox from "components/MDBox";
import Maps from "google/Map";
import MDTypography from "components/MDTypography";
import ChangePasswordModal from "layouts/Modals/ChangePasswordModal.js";
import SalesRepInfoCards from "layouts/distributor-sales-rep-dashboard/components/salesRepInfoCards";
import CategorySpiderChartCard from "layouts/distributor-sales-rep-dashboard/components/categorySpiderChartCard";
import apiClient from "api-client";
import CustomerAgingCard from "muiComponents/Cards/InfoCards/CustomerAgingCard";
import CustomerPerformanceBubbleChart from "layouts/distributor-sales-rep-dashboard/components/customerPerformanceBubbleChart";
import CustomDateFilter from "components/CustomDateFilter";
import { defaultTimeFrame, Trend } from "helper";
import FallOffOrSpikeCard from "muiComponents/Cards/InfoCards/FallOffOrSpikeCard";
import { useLoader } from "context/loaderContext";

export const DistributorSalesRepLandingPage = () => {
  const {
    user: {
      isSuperAdmin,
      user: { id },
    },
    getUserName,
  } = useUser();
  const userName = getUserName();
  const isSmallScreen = useMediaQuery("(max-width:600px)");
  const { showLoader } = useLoader();

  const [customers, setCustomers] = useState([]);
  const [customRange, setCustomRange] = useState(defaultTimeFrame);
  const [updatedMarker, setUpdatedMarker] = useState([]);
  const [fallOff, setFallOff] = useState([]);
  const [spikes, setSpikes] = useState([]);

  useEffect(() => {
    const fetchTopAgingAccounts = async () => {
      try {
        showLoader(true);
        if (id) {
          const { data } = await apiClient.get(
            `customer-aging/sales-rep/${id}/top-5-aging-accounts`
          );
          setCustomers(data);
        }
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      } finally {
        showLoader(false);
      }
    };
    fetchTopAgingAccounts();
  }, []);

  useEffect(() => {
    fetchSalesRepsCustomersLocation();
    fetchSpikesAndFalloffs(Trend.Fall);
    fetchSpikesAndFalloffs(Trend.Spike);
  }, []);

  const fetchSalesRepsCustomersLocation = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`sales-rep/${id}/customers-locations`);
      setUpdatedMarker(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchSpikesAndFalloffs = async (trend) => {
    try {
      showLoader(true);
      const {
        data: { data },
      } = await apiClient.get(`sales-rep/fall-spike/${id}`, {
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
          {userName ? `${userName}'s Dashboard` : "Sales Representative Dashboard"}
        </MDTypography>
        <MDBox display="flex" gap={2}>
          <CustomDateFilter onChange={setCustomRange} value={customRange} />
        </MDBox>
      </MDBox>
      <MDBox mb={4}>
        <SalesRepInfoCards customRange={customRange} />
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

      <MDBox mt={4.5}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <MDBox p={2}>
                <Maps data={updatedMarker} sourceOption={[]} isSalesRep={true} salesRepId={id} />
              </MDBox>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            {!isSmallScreen && <Notifications />}
          </Grid>
        </Grid>
      </MDBox>
      <Grid container spacing={3} mt={2}>
        <Grid item xs={12}>
          <CategorySpiderChartCard />
        </Grid>
      </Grid>

      <Grid container spacing={3} mt={2}>
        <Grid item xs={12}>
          <CustomerPerformanceBubbleChart />
        </Grid>
      </Grid>

      {!isSuperAdmin && <ChangePasswordModal />}
    </>
  );
};
