import { useEffect, useState } from "react";
import { Card, Switch, useMediaQuery } from "@mui/material";
import { useParams } from "react-router-dom";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import Dropdown from "components/Dropdown";
import SpiderChart from "muiComponents/Charts/SpiderChart";

import apiClient from "api-client";
import { SALES_REP } from "api-client/endpoints";
import { useUser } from "context/userContext";
import CustomDateFilter from "components/CustomDateFilter";
import { defaultTimeFrame } from "helper";
import { useLoader } from "context/loaderContext";

const CustomerSpiderChartCard = () => {
  const isSmallScreen = useMediaQuery("(max-width:600px)");

  const { getUserId } = useUser();
  const salesRepId = getUserId();
  const { id: customerId } = useParams();
  const { showLoader } = useLoader();

  const [categoryOptions, setCategoryOptions] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [spiderChartData, setSpiderChartData] = useState(null);
  const [viewMode, setViewMode] = useState("amount");
  const [timeFrameView, setTimeFrameView] = useState(true);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        showLoader(true);
        const { data } = await apiClient.get(
          `${SALES_REP}/${salesRepId}/${customerId}/customer-product-categories`
        );
        const formattedOptions = data?.map((cat) => ({
          id: cat?.id,
          name: cat?.name,
        }));
        setCategoryOptions(formattedOptions);
        if (formattedOptions?.length) {
          setSelectedCategories(formattedOptions.slice(0, 7)?.map((opt) => opt?.id));
        }
      } catch (error) {
        console.error(error?.response?.data?.message || error.message);
      } finally {
        showLoader(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchSpiderChartData = async () => {
      if (selectedCategories?.length === 0) {
        setSpiderChartData(null);
        return;
      }
      try {
        showLoader(true);
        const { data } = await apiClient.get(
          `${SALES_REP}/${salesRepId}/${customerId}/customer-products-sales`,
          {
            categories: JSON.stringify(selectedCategories),
            ...(timeFrameView ? dateRange : {}),
            timeFrameToggle: timeFrameView,
          }
        );
        setSpiderChartData(data || []);
      } catch (error) {
        console.error(error?.response?.data?.message || error.message);
      } finally {
        showLoader(false);
      }
    };

    fetchSpiderChartData();
  }, [dateRange, timeFrameView, , selectedCategories]);

  const handleCategoryChange = (value) => {
    setSelectedCategories(value);
    if (!value || value?.length === 0) {
      setSpiderChartData(null);
    }
  };

  const handleViewModeChange = (e) => setViewMode(e.target.checked ? "percent" : "amount");

  const handleTimeFrameModeChange = () => setTimeFrameView((pre) => !pre);

  return (
    <>
      <Card>
        <MDBox p={3}>
          <MDBox
            display="flex"
            flexDirection={isSmallScreen ? "column" : "row"}
            justifyContent="space-between"
            alignItems={isSmallScreen ? "flex-start" : "center"}
            mb={3}
          >
            <MDTypography variant="h6" gutterBottom mb={isSmallScreen ? 2 : 0}>
              Customer Spider Graph
            </MDTypography>
            <MDBox display="flex" alignItems="center" gap={3}>
              {timeFrameView && (
                <CustomDateFilter onChange={setDateRange} value={dateRange} exclude={["all"]} />
              )}
              <MDTypography variant="h6" gutterBottom>
                Category:
              </MDTypography>
              <MDBox width={isSmallScreen ? "100%" : "250px"}>
                <Dropdown
                  placeholder="Select Category"
                  options={categoryOptions}
                  selected={selectedCategories}
                  onChange={handleCategoryChange}
                  getOptionLabel={(option) => option?.name}
                  multiSelect
                  maxSelections={7}
                  selectionUnit="Categories"
                />
              </MDBox>

              <MDBox display="flex" justifyContent="flex-end" mb={2}>
                <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                  <Switch checked={viewMode === "percent"} onChange={handleViewModeChange} />
                  <MDTypography variant="button" fontWeight="regular" color="text" sx={{ ml: 1 }}>
                    {viewMode === "percent" ? "% Change" : "$ Amount"}
                  </MDTypography>
                </label>
              </MDBox>

              <MDBox display="flex" justifyContent="flex-end" mb={2}>
                <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                  <Switch checked={timeFrameView === true} onChange={handleTimeFrameModeChange} />
                  <MDTypography variant="button" fontWeight="regular" color="text" sx={{ ml: 1 }}>
                    {timeFrameView === true ? "Time Frame View" : "Pillar View"}
                  </MDTypography>
                </label>
              </MDBox>
            </MDBox>
          </MDBox>

          {spiderChartData && spiderChartData?.length > 0 ? (
            <MDBox
              sx={{
                height: isSmallScreen ? "350px" : "450px",
                position: "relative",
                width: "100%",
              }}
            >
              <SpiderChart
                rawData={spiderChartData}
                viewMode={viewMode}
                timeFrameView={timeFrameView}
              />
            </MDBox>
          ) : (
            <MDBox
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              minHeight="300px"
            >
              <MDTypography variant="body1" color="secondary">
                No Spider Graph data available.
              </MDTypography>
            </MDBox>
          )}
        </MDBox>
      </Card>
    </>
  );
};

export default CustomerSpiderChartCard;
