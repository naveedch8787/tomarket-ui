import { useEffect, useState } from "react";

import { Grid } from "@mui/material";

import { useFunText } from "hooks/useFunText";
import DistributorDashboardInfoCard from "muiComponents/Cards/InfoCards/DistributorDashboardInfoCard";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { SALES_REP } from "api-client/endpoints";
import { formatDollarAmount } from "helper";
import { useLoader } from "context/loaderContext";

const SalesRepInfoCards = ({ customRange }) => {
  const { getFunText } = useFunText();
  const { getUserId } = useUser();
  const userId = getUserId();
  const { showLoader } = useLoader();

  const [dashboardData, setDashboardData] = useState({
    sales: 0,
    backOrders: 0,
    agingAccounts: 0,
    fallOff: 0,
    activeBuyers: 0,
    fallOffInstances: 0,
    topTerritory: "",
    fallOffWeek: "",
    topTerritoryName: "",
  });

  useEffect(() => {
    const dummyData = {
      sales: 0,
      backOrders: 0,
      agingAccounts: 0,
      fallOff: 0,
      fallOffInstances: 0,
      fallOffWeek: "",
      activeBuyers: 0,
      topTerritory: "20%",
      topTerritoryName: "Colorado Springs",
    };

    setDashboardData(dummyData);
  }, []);

  useEffect(() => {
    fetchActiveCustomers();
    fetchBackOrderCount();
    fetchCustomerAgingAccounts();
    fetchTotalSales();
  }, [customRange]);

  const fetchCustomerAgingAccounts = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`customer-aging/sales-rep/${userId}/count`, customRange);
      setDashboardData((pre) => ({ ...pre, agingAccounts: data?.count }));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchActiveCustomers = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`${SALES_REP}/${userId}/customers-count`, customRange);
      setDashboardData((pre) => ({ ...pre, activeBuyers: data?.count }));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTotalSales = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`${SALES_REP}/${userId}/total-sales`, customRange);
      setDashboardData((pre) => ({ ...pre, sales: data?.totalSales }));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchBackOrderCount = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`short-order/sales-rep/${userId}/count`, customRange);
      setDashboardData((pre) => {
        return { ...pre, backOrders: data?.count };
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const dashCardData = [
    {
      title: getFunText("dashboard.sales"),
      value: `${formatDollarAmount(dashboardData.sales)}`,
      centered: true,
    },
    {
      title: getFunText("dashboard.backOrders"),
      value: dashboardData.backOrders,
      centered: true,
    },
    {
      title: getFunText("dashboard.agingAccounts"),
      value: dashboardData.agingAccounts,
      centered: true,
    },
    // {
    //   title: getFunText("dashboard.fallOff"),
    //   value: `${dashboardData.fallOff}%`,
    //   secondaryValue: `${dashboardData.fallOffInstances} instances`,
    //   secondaryTitle: dashboardData.fallOffWeek,
    //   arrow: "up",
    //   tooltip: `${dashboardData.fallOffWeek} – ${dashboardData.fallOffInstances} instances`,
    // },
    // {
    //   title: getFunText("dashboard.activeBuyers"),
    //   value: dashboardData.activeBuyers,
    //   centered: true,
    // },
    // {
    //   title: getFunText("dashboard.topTerritory"),
    //   value: dashboardData.topTerritory,
    //   secondaryTitle: "Colorado Springs!",
    //   arrow: "up",
    // },
  ];

  return (
    <Grid container spacing={3}>
      {dashCardData?.map((data, index) => (
        <Grid item xs={12} sm={6} md={4} key={index}>
          <DistributorDashboardInfoCard {...data} height="145px" />
        </Grid>
      ))}
    </Grid>
  );
};

export default SalesRepInfoCards;
