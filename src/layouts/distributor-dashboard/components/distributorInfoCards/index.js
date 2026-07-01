import { useEffect, useMemo, useState } from "react";
import { Grid } from "@mui/material";
import { useFunText } from "hooks/useFunText";
import DistributorDashboardInfoCard from "muiComponents/Cards/InfoCards/DistributorDashboardInfoCard";
import apiClient from "api-client";
import { useUser } from "context/userContext";
import { formatDollarAmount } from "helper";
import { useLoader } from "context/loaderContext";

const DistributorInfoCards = ({ customRange }) => {
  const { getFunText } = useFunText();
  const { getDistributorId } = useUser();
  const { showLoader } = useLoader();
  const distributorId = getDistributorId();
  const [redirectId, setRedirectId] = useState({});

  const [dashboardData, setDashboardData] = useState({
    sales: 0,
    orders: 0,
    backOrders: 0,
    agingAccounts: 0,
    fallOff: 0,
    activeBuyers: 0,
    topSalesRep: "",
    topTerritory: "",
  });

  useEffect(() => {
    fetchTopSalesRep();
    fetchBackOrderCount();
    fetchCustomerAgingAccounts();
    fetchDistributorCustomersCount();
    fetchDistributorTotalOrdersCount();
  }, [customRange]);

  const fetchTopSalesRep = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(
        `distributors/${distributorId}/top-sales-rep`,
        customRange
      );
      setDashboardData((pre) => {
        return { ...pre, topSalesRep: data?.repName };
      });
      setRedirectId((pre) => {
        return { ...pre, topRep: data?.salesRepId };
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchDistributorTotalOrdersCount = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(
        `sales/distributors/${distributorId}/total-orders`,
        customRange
      );
      setDashboardData((pre) => {
        return { ...pre, orders: data.totalOrders, sales: data.sales };
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchDistributorCustomersCount = async () => {
    try {
      const { data } = await apiClient.get(
        `distributors/${distributorId}/total-customers`,
        customRange
      );
      setDashboardData((pre) => {
        return { ...pre, activeBuyers: data?.totalCustomers };
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchCustomerAgingAccounts = async () => {
    try {
      const { data } = await apiClient.get(
        `customer-aging/distributor/${distributorId}/count`,
        customRange
      );
      setDashboardData((pre) => {
        return { ...pre, agingAccounts: data?.count };
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchBackOrderCount = async () => {
    try {
      const { data } = await apiClient.get(
        `short-order/distributor/${distributorId}/count`,
        customRange
      );
      setDashboardData((pre) => {
        return { ...pre, backOrders: data?.count };
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const dashCardData = [
    {
      title: getFunText("dashboard.sales"),
      value: `${formatDollarAmount(dashboardData.sales)}`,
      secondaryTitle: `${dashboardData.orders} Orders`,
    },
    {
      title: getFunText("dashboard.backOrders"),
      value: dashboardData.backOrders,
    },
    {
      title: getFunText("dashboard.agingAccounts"),
      value: `${dashboardData.agingAccounts}`,
    },
    {
      title: getFunText("dashboard.fallOff"),
      value: `${dashboardData.fallOff}%`,
    },
    {
      title: getFunText("dashboard.activeBuyers"),
      value: `${dashboardData.activeBuyers}`,
    },
    {
      title: getFunText("dashboard.topSalesRep"),
      value: dashboardData.topSalesRepPercentage,
      secondaryTitle: dashboardData.topSalesRep,
      arrow: "up",
    },
  ];

  return (
    <Grid container spacing={3}>
      {dashCardData?.map((data, index) => (
        <Grid item xs={12} sm={6} md={4} key={index}>
          <DistributorDashboardInfoCard {...data} redirectId={redirectId} height="145px" />
        </Grid>
      ))}
    </Grid>
  );
};

export default DistributorInfoCards;
