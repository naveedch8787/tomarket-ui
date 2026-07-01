import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { PieChart, LineChart, ProductSalesMultilineChart } from "graphs";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import { useMediaQuery } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import Notifications from "layouts/notifications";
import DashBoardInfoCard from "muiComponents/Cards/InfoCards/DashboardInfoCard";
import DropdownMenu from "muiComponents/MultiSelectDropdown";
import { useUser } from "context/userContext";
import Maps from "../../google/Map";
import Dropdown from "components/Dropdown";
import ChangePasswordModal from "../Modals/ChangePasswordModal.js";

import apiClient from "api-client";
import { isTrialEnded, AccountType, getYears, defaultTimeFrame, ALL_DISTRIBUTORS } from "helper";
import AddPaymentAlert from "layouts/dashboard/components/AddPaymentAlert";
import {
  CONNECTIONS_BRAND_DISTRIBUTOR,
  BRAND_TOP_SELLING_PRODUCT,
  BRAND_MONTHLY_BUYERS,
  BRAND_PRODUCT_SALES,
  SALES_RECORD,
  SALES_STATS,
  BUYERS_LOCATIONS,
} from "api-client/endpoints";
import { useFunText } from "hooks/useFunText";
import CustomDateFilter from "components/CustomDateFilter";
import { useLoader } from "context/loaderContext";
import TopDistributorsCard from "muiComponents/Cards/InfoCards/TopDistributorsCard";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const CHART_HAMBURGER = [
  "Sales by Customer",
  "Sales by Product",
  "Sales by Distributor",
  "Customers by Month",
  "Top Product sold by Month",
  "Products Sold by Month",
];

const DEFAULT_SELECTED_YEAR = {
  id: new Date().getFullYear(),
  name: `${new Date().getFullYear()}`,
};

const TRIAL_MODAL_MAX_COUNT = 2;

const years = getYears();

const Dashboard = () => {
  const { user, getBrandId } = useUser();
  const isSmallScreen = useMediaQuery("(max-width:600px)");
  const { showLoader } = useLoader();
  const [showPaymentAlert, setShowPaymentAlert] = useState(false);
  const [updatedMarker, setUpdatedMarker] = useState([]);
  const [noOfBuyers, setNoOfBuyers] = useState([]);
  const [productQuantity, setProductQuantity] = useState([]);
  const [productSalesByMonth, setProductSalesByMonth] = useState([]);
  const [graphData, setGraphData] = useState({
    buyersSales: [],
    productsSales: [],
    distributorsSales: [],
  });
  const [tableColumns, setTableColumns] = useState(CHART_HAMBURGER);
  const [sales, setSales] = useState({
    totalSales: 0,
    noOfBuyers: 0,
    topBuyer: "No customers found",
  });
  const [orders, setOrders] = useState({
    totalOrders: 0,
    noOfBuyers: 0,
    topBuyer: "No customers found",
  });
  const [topDistributors, setTopDistributors] = useState([]);
  const brandId = getBrandId();
  const [distributors, setDistributors] = useState([]);
  const [selectedDistributor, setSelectedDistributor] = useState(ALL_DISTRIBUTORS);
  const [selectedProductYear, setSelectedProductYear] = useState(DEFAULT_SELECTED_YEAR);
  const [selectedBuyerYear, setSelectedBuyerYear] = useState(DEFAULT_SELECTED_YEAR);
  const [selectedProductSales, setSelectedProductSales] = useState(DEFAULT_SELECTED_YEAR);

  const { defaultDateRange } = useDefaultUserConfigs();
  const [customRange, setCustomRange] = useState(defaultDateRange);
  const [cardsDateRange, setCardsDateRange] = useState(defaultDateRange);
  const [trialEnded, setTrialEnded] = useState(false);
  const trialStartDate = user?.user?.account?.trialStartDate ?? "";
  const accountType = user?.user?.account?.accountType ?? "";
  const subscription = user?.user?.account?.subscription ?? "free";
  const { getFunText } = useFunText();
  const [redirectId, setRedirectId] = useState({});

  const {
    user: { isImpersonating },
  } = useUser();

  useEffect(() => {
    const shouldShowToast = localStorage.getItem("showWelcomeToast");

    if (shouldShowToast) {
      localStorage.removeItem("showWelcomeToast");
      toast.success(getFunText("welcome", { User: user?.user?.account?.accountName }));
    }
  }, []);

  useEffect(() => {
    if (accountType === AccountType.BRAND && trialStartDate) {
      const trialEnded = isTrialEnded(trialStartDate);
      setTrialEnded(trialEnded);
      const today = new Date().toISOString().split("T")[0];
      const viewsJSON = localStorage.getItem("trialInfoViews");
      const views = viewsJSON ? JSON.parse(viewsJSON) : {};

      const todayViews = views[today] || 0;

      const shouldShowTrialAlert = () => {
        if (trialEnded) return true;

        if (todayViews < TRIAL_MODAL_MAX_COUNT) {
          views[today] = todayViews + 1;
          localStorage.setItem("trialInfoViews", JSON.stringify(views));
          return true;
        }

        return false;
      };

      setShowPaymentAlert(shouldShowTrialAlert());
    }
  }, [user, accountType, trialStartDate, subscription]);

  useEffect(() => {
    if (selectedDistributor) {
      selectedDistributor?.showPrice === true ? fetchData("sales") : fetchData("orders");
    }
    fetchTopDistributors();
  }, [selectedDistributor, cardsDateRange]);

  useEffect(() => {
    if (selectedDistributor) {
      fetchPieChartData();
    }
  }, [selectedDistributor, customRange]);

  const charts = [
    { title: "Sales by Customer", data: graphData.buyersSales },
    { title: "Sales by Product", data: graphData.productsSales },
    { title: "Sales by Distributor", data: graphData.distributorsSales },
    {
      title: "Customers by Month",
      chartType: "buyers",
      data: noOfBuyers,
      dataKey: "buyersCount",
    },
    {
      title: "Top Product sold by Month",
      chartType: "products",
      data: productQuantity,
      dataKey: "totalQuantity",
    },
    {
      title: "Products Sold by Month",
      chartType: "multiline",
      data: productSalesByMonth,
      dataKey: "sales",
    },
  ];

  useEffect(() => {
    fetchDistributors();
  }, []);

  useEffect(() => {
    fetchBuyersLocation();
    fetchProductsLineChartData(selectedProductYear);
    fetchBuyersLineChartData(selectedBuyerYear.id);
    fetchProductSalesByMonth(selectedProductSales.id);
  }, [selectedDistributor]);

  const getDistributorParams = (selectedDistributor, additionalParams = {}) => {
    const params = { ...additionalParams };

    if (selectedDistributor?.id !== "") {
      params.distributorId = selectedDistributor.id;
    }

    return params;
  };

  const fetchData = async (type) => {
    try {
      showLoader(true);
      const params = getDistributorParams(selectedDistributor, {
        type,
        ...cardsDateRange,
      });
      const { data } = await apiClient.get(SALES_RECORD, params);
      if (type === "sales") {
        const { totalSales, topBuyer, numberOfBuyers } = data;
        setSales({
          totalSales: totalSales || 0,
          topBuyer,
          noOfBuyers: numberOfBuyers,
        });
      } else if (type === "orders") {
        const { totalOrders, topBuyer, numberOfBuyers } = data;
        setOrders({
          totalOrders: totalOrders || 0,
          topBuyer,
          noOfBuyers: numberOfBuyers,
        });
      }
      setRedirectId((pre) => {
        return { ...pre, topBuyer: data?.topBuyerId };
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchBuyersLocation = async () => {
    try {
      showLoader(true);
      const params = getDistributorParams(selectedDistributor);
      const { data } = await apiClient.get(BUYERS_LOCATIONS, params);
      setUpdatedMarker(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopDistributors = async () => {
    try {
      showLoader(true);
      const params = getDistributorParams(selectedDistributor, {
        ...cardsDateRange,
      });
      const { data } = await apiClient.get(`sales/top-distributors/${brandId}`, params);
      setTopDistributors(data);
    } catch (error) {
      console.error(error);
    } finally {
      showLoader(false);
    }
  };

  const fetchDistributors = async () => {
    try {
      const { data } = await apiClient.get(CONNECTIONS_BRAND_DISTRIBUTOR);
      const mappedDistributors = data?.map((connection) => ({
        id: connection?.distributor?.id,
        name: connection?.distributor?.name,
        showPrice: connection?.distributor?.showPrice,
      }));

      const finalList = [ALL_DISTRIBUTORS, ...mappedDistributors];
      setDistributors(finalList);
      setSelectedDistributor(ALL_DISTRIBUTORS);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchPieChartData = async () => {
    try {
      showLoader(true);
      const params = getDistributorParams(selectedDistributor, { ...customRange });
      const { data } = await apiClient.get(SALES_STATS, params);
      setGraphData({
        buyersSales: data?.buyersSales || [],
        productsSales: data?.productsSales || [],
        distributorsSales: data?.distributorsSales || [],
      });
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchBuyersLineChartData = async (year) => {
    try {
      showLoader(true);
      const params = getDistributorParams(selectedDistributor, { year });
      const { data } = await apiClient.get(BRAND_MONTHLY_BUYERS, params);
      setNoOfBuyers(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchProductsLineChartData = async (year) => {
    try {
      showLoader(true);
      const params = getDistributorParams(selectedDistributor, { year });
      const { data } = await apiClient.get(BRAND_TOP_SELLING_PRODUCT, params);
      setProductQuantity(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchProductSalesByMonth = async (year) => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(
        `${BRAND_PRODUCT_SALES}/${year}`,
        getDistributorParams(selectedDistributor)
      );
      setProductSalesByMonth(data);
    } catch (error) {
      console.error(
        "Error fetching product sales by month:",
        error?.response?.data?.message || error?.message
      );
    } finally {
      showLoader(false);
    }
  };
  const handleDistributorChange = ({ id }) =>
    setSelectedDistributor(distributors.find((dist) => dist?.id === id));

  const handleProductYearChange = (selectedOption) => {
    setSelectedProductYear(selectedOption?.id);
    fetchProductsLineChartData(selectedOption?.id);
  };

  const handleBuyerYearChange = (selectedOption) => {
    setSelectedBuyerYear(selectedOption?.id);
    fetchBuyersLineChartData(selectedOption?.id);
  };

  const handleProductSalesYearChange = (selectedOption) => {
    setSelectedProductSales(selectedOption);
    fetchProductSalesByMonth(selectedOption?.id);
  };

  const dashCardForSalesData = [
    {
      title: "Total Sales",
      value: `$${sales.totalSales}`,
    },
    {
      title: getFunText("dashboard.topCustomer"),
      value:
        sales.topBuyer && sales.topBuyer !== "No customer found"
          ? getFunText("dashboard.topCustomerName", { Name: sales.topBuyer })
          : sales.topBuyer,
    },
    {
      title: getFunText("dashboard.noOfCustomers"),
      value: sales.noOfBuyers,
    },
  ];

  const dashCardForOrdersData = [
    {
      title: "All Time Orders",
      value: orders.totalOrders,
    },
    {
      title: getFunText("dashboard.topCustomer"),
      value:
        orders.topBuyer && orders.topBuyer !== "No customers found"
          ? getFunText("dashboard.topCustomerName", { Name: orders.topBuyer })
          : orders.topBuyer,
    },
    {
      title: getFunText("dashboard.noOfCustomers"),
      value: orders.noOfBuyers,
    },
  ];
  return (
    <>
      {!isImpersonating &&
        showPaymentAlert &&
        accountType === AccountType.BRAND &&
        subscription === "free" && (
          <AddPaymentAlert
            onClose={() => setShowPaymentAlert(false)}
            trialEnded={trialEnded}
            showModal={showPaymentAlert}
          />
        )}
      <MDBox py={3}>
        <MDBox display="flex" justifyContent="space-between" p={3}>
          <MDTypography variant="h5" gutterBottom>
            Brand Dashboard
          </MDTypography>

          <MDBox
            marginTop={3}
            display="flex"
            gap={2}
            justifyContent={isSmallScreen ? "center" : "flex-end"}
          >
            <CustomDateFilter onChange={setCardsDateRange} value={cardsDateRange} />
            <Dropdown
              options={distributors}
              value={selectedDistributor}
              onChange={handleDistributorChange}
              getOptionLabel={(option) => option?.name || ""}
              isOptionEqualToValue={(option, value) => option?.id === value?.id}
              fullWidth
              placeholder={"Select Distributor"}
            />
          </MDBox>
        </MDBox>
        <Grid container spacing={3}>
          {selectedDistributor
            ? selectedDistributor?.showPrice
              ? dashCardForSalesData.map((data, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <DashBoardInfoCard {...data} redirectId={redirectId} />
                  </Grid>
                ))
              : dashCardForOrdersData.map((data, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <DashBoardInfoCard {...data} redirectId={redirectId} />
                  </Grid>
                ))
            : dashCardForOrdersData.map((data, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <DashBoardInfoCard {...data} redirectId={redirectId} />
                </Grid>
              ))}
          <Grid item xs={12} sm={6} md={4}>
            <TopDistributorsCard
              title={getFunText("dashboard.topDistributors")}
              value={topDistributors?.topDistributors}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TopDistributorsCard
              title={getFunText("dashboard.topReps")}
              value={topDistributors?.topReps}
            />
          </Grid>
        </Grid>

        <MDBox mt={4.5}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <MDBox p={2}>
                  <Maps data={updatedMarker} />
                </MDBox>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              {!isSmallScreen && <Notifications selectedDistributor={selectedDistributor?.id} />}
            </Grid>
          </Grid>
        </MDBox>

        {/* <MDBox marginTop={3}>
          <LowInventoryProducts />
        </MDBox> */}

        <MDBox
          marginTop={3}
          display="flex"
          gap={2}
          justifyContent={isSmallScreen ? "center" : "flex-end"}
        >
          <CustomDateFilter onChange={setCustomRange} value={customRange} />
        </MDBox>

        <MDBox marginTop={3}>
          <Card>
            <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
              <MDBox>
                <MDTypography variant="h5" gutterBottom>
                  Charts
                </MDTypography>
              </MDBox>
              <MDBox
                sx={{
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <MDBox mr={2}>
                  <DropdownMenu
                    tableColumns={tableColumns}
                    columns={charts}
                    setTableColumns={setTableColumns}
                  />
                </MDBox>
              </MDBox>
            </MDBox>
            <MDBox mt={4.5} mx={2}>
              <Grid container spacing={3}>
                {charts.slice(0, 3).map(
                  (chart, index) =>
                    tableColumns.includes(chart.title) && (
                      <Grid key={index} item xs={12} md={6} lg={4}>
                        <PieChart
                          title={chart?.title}
                          data={chart?.data}
                          dataKey={selectedDistributor?.showPrice ? "totalSales" : "totalOrders"}
                        />
                      </Grid>
                    )
                )}
              </Grid>
              <MDBox mt={4.5} mb={2}>
                <Grid container spacing={3}>
                  {charts.slice(3).map((chart, index) =>
                    tableColumns.includes(chart?.title) &&
                    (chart?.chartType === "products" || chart?.chartType === "buyers") ? (
                      <Grid key={index} item xs={12} md={6}>
                        <Card>
                          <MDBox p={3}>
                            <MDBox
                              display="flex"
                              justifyContent="flex-end"
                              alignItems="center"
                              mb={-6}
                            >
                              <Grid item xs={12} sm={3} md={2} lg={2}>
                                {(chart?.chartType === "products" ||
                                  chart?.chartType === "buyers") && (
                                  <Dropdown
                                    options={years}
                                    value={
                                      chart.chartType === "products"
                                        ? selectedProductYear
                                        : selectedBuyerYear
                                    }
                                    onChange={
                                      chart.chartType === "products"
                                        ? handleProductYearChange
                                        : handleBuyerYearChange
                                    }
                                    getOptionLabel={(option) => option?.name}
                                    fullWidth
                                  />
                                )}
                              </Grid>
                            </MDBox>
                            <LineChart
                              title={chart?.title}
                              data={chart?.data}
                              dataKey={chart?.dataKey}
                              chartType={chart?.chartType}
                            />
                          </MDBox>
                        </Card>
                      </Grid>
                    ) : null
                  )}
                </Grid>
              </MDBox>
              <MDBox mt={4.5} mb={2}>
                <Grid container spacing={3}>
                  {charts.map((chart, index) =>
                    tableColumns.includes(chart?.title) && chart?.chartType === "multiline" ? (
                      <Grid item xs={12} key={index}>
                        <ProductSalesMultilineChart
                          title={chart?.title}
                          data={chart?.data}
                          dataKey={chart?.dataKey}
                          selectedYear={selectedProductSales}
                          handleYearChange={handleProductSalesYearChange}
                        />
                      </Grid>
                    ) : null
                  )}
                </Grid>
              </MDBox>
            </MDBox>
          </Card>
          {!user?.isSuperAdmin && <ChangePasswordModal />}
        </MDBox>
      </MDBox>
    </>
  );
};

export default Dashboard;
