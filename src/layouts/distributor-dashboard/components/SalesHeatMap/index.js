import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Grid, Card } from "@mui/material";

import HeatMap from "graphs/HeatMap";
import Dropdown from "components/Dropdown";
import MDTabs from "components/MDTabs";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { getYears } from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { USERS, SALES_REP_REPORT } from "api-client/endpoints";

const DEFAULT_SELECTED_YEAR = {
  id: new Date().getFullYear(),
  name: `${new Date().getFullYear()}`,
};

const viewTabs = [
  { heading: "Monthly", accessor: "monthly" },
  { heading: "Quarterly", accessor: "quarterly" },
];

const years = getYears();

const SalesHeatMap = () => {
  const [viewMode, setViewMode] = useState("monthly");
  const [selectedYear, setSelectedYear] = useState(DEFAULT_SELECTED_YEAR);
  const [salesRepOptions, setSalesRepOptions] = useState([]);
  const [selectedSalesRep, setSelectedSalesRep] = useState([]);
  const [heatmapData, setHeatmapData] = useState({});
  const { getDistributorId, getAccountId } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSalesReps = async () => {
      try {
        const { data } = await apiClient.get(`${USERS}/${getAccountId()}/sales-rep`);
        const reps = data?.map((rep) => ({
          id: rep?.id,
          name: rep?.userName,
        }));
        setSalesRepOptions(reps);
        setSelectedSalesRep(reps.slice(0, 3)?.map((rep) => rep.id));
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      }
    };

    fetchSalesReps();
  }, [getAccountId()]);

  useEffect(() => {
    if (selectedSalesRep?.length > 0) {
      fetchSalesRepData();
    }
  }, [viewMode, selectedSalesRep, selectedYear]);

  const fetchSalesRepData = async () => {
    try {
      const { data } = await apiClient.get(`${SALES_REP_REPORT}/${getDistributorId()}`, {
        salesRepIds: JSON.stringify(selectedSalesRep),
        currentYear: selectedYear.id,
        previousYear: selectedYear.id - 1,
        view: viewMode,
      });
      setHeatmapData(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleViewChange = (newView) => setViewMode(newView);

  const handleYearChange = (newYear) => {
    const yearObject = years.find((y) => y.id === newYear.id) || DEFAULT_SELECTED_YEAR;
    setSelectedYear(yearObject);
  };

  const handleSalesRepChange = (value) => {
    setSelectedSalesRep(value);
    if (!value || value.length === 0) {
      setHeatmapData({});
    }
  };

  const handleClick = (rep, period) => {
    const query = new URLSearchParams({
      period,
      year: selectedYear.id,
    }).toString();
    viewMode === "monthly" && query && navigate(`/sales-rep/${rep}?` + query);
  };

  return (
    <Card>
      <MDBox p={3}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <MDTypography variant="h6">Sales Rep Comparison</MDTypography>
          </Grid>
          <Grid item xs={12} lg={4}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={4}>
                <MDTypography variant="h6" gutterBottom>
                  View :
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <MDTabs tabs={viewTabs} setActiveTab={handleViewChange} />
              </Grid>
              <Grid item xs={4}>
                <MDTypography variant="h6" gutterBottom>
                  Rep :
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <Dropdown
                  placeholder="Select Sales Rep"
                  options={salesRepOptions}
                  selected={selectedSalesRep}
                  onChange={handleSalesRepChange}
                  getOptionLabel={(option) => option?.name}
                  multiSelect
                  maxSelections={5}
                  selectionUnit="Reps"
                />
              </Grid>
              <Grid item xs={4}>
                <MDTypography variant="h6" gutterBottom>
                  Year :
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <Dropdown
                  options={years}
                  selected={selectedYear.id}
                  onChange={handleYearChange}
                  getOptionLabel={(option) => option?.name}
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} lg={8}>
            {heatmapData && Object.keys(heatmapData)?.length > 0 ? (
              <HeatMap
                view={viewMode}
                data={heatmapData}
                salesReps={salesRepOptions?.filter((rep) => selectedSalesRep.includes(rep.id))}
                onCellClick={handleClick}
              />
            ) : (
              <MDBox
                display="flex"
                justifyContent="center"
                alignItems="center"
                height="100%"
                minHeight="300px"
              >
                <MDTypography variant="body1" color="secondary">
                  No sales data available for the selected filters.
                </MDTypography>
              </MDBox>
            )}
          </Grid>
        </Grid>
      </MDBox>
    </Card>
  );
};

export default SalesHeatMap;
