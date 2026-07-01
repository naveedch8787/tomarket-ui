import { useEffect, useState } from "react";

import { Grid, Card } from "@mui/material";
import HeatMap from "graphs/HeatMap";
import Dropdown from "components/Dropdown";
import MDTabs from "components/MDTabs";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { getYears } from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import {
  SALES_TERRITORIES,
  SALES_TERRITORY_REPORT,
  SALES_TERRITORY_QUARTERLY_REPORT,
} from "api-client/endpoints";

const DEFAULT_SELECTED_YEAR = {
  id: new Date().getFullYear(),
  name: `${new Date().getFullYear()}`,
};

const years = getYears();

const viewTabs = [
  { heading: "Monthly", accessor: "monthly" },
  { heading: "Quarterly", accessor: "quarterly" },
];

const TerritoryHeatMap = () => {
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();

  const [viewMode, setViewMode] = useState("monthly");
  const [selectedYear, setSelectedYear] = useState(DEFAULT_SELECTED_YEAR);
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [selectedTerritory, setSelectedTerritory] = useState([]);
  const [heatmapData, setHeatmapData] = useState({});

  useEffect(() => {
    const fetchTerritories = async () => {
      try {
        const { data } = await apiClient.get(`${SALES_TERRITORIES}/${distributorId}`);

        setTerritoryOptions(data);
        setSelectedTerritory(data?.slice(0, 3)?.map((territory) => territory?.id));
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      }
    };

    fetchTerritories();
  }, [distributorId]);

  useEffect(() => {
    if (selectedTerritory?.length > 0) {
      if (viewMode === "monthly") {
        fetchTerritoryReport();
      } else if (viewMode === "quarterly") {
        fetchTerritoryQuarterlyReport();
      }
    }
  }, [viewMode, selectedTerritory, selectedYear]);

  const fetchTerritoryReport = async () => {
    try {
      const { data } = await apiClient.get(`${SALES_TERRITORY_REPORT}/${distributorId}`, {
        territoryIds: JSON.stringify(selectedTerritory),
        currentYear: selectedYear?.id,
        previousYear: selectedYear?.id - 1,
      });
      setHeatmapData(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchTerritoryQuarterlyReport = async () => {
    try {
      const { data } = await apiClient.get(`${SALES_TERRITORY_QUARTERLY_REPORT}/${distributorId}`, {
        territoryIds: JSON.stringify(selectedTerritory),
        currentYear: selectedYear?.id,
        previousYear: selectedYear?.id - 1,
      });
      setHeatmapData(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleViewChange = (newView) => setViewMode(newView);

  const handleYearChange = (newYear) => {
    const yearObject = years?.find((y) => y?.id === newYear?.id) || DEFAULT_SELECTED_YEAR;
    setSelectedYear(yearObject);
  };

  const handleTerritoryChange = (value) => {
    setSelectedTerritory(value);
    if (!value || value?.length === 0) {
      setHeatmapData({});
    }
  };

  const handleClick = (territoryId, month) => {
    const query = new URLSearchParams({
      territory: territoryId,
      month,
      viewMode,
    }).toString();
  };

  return (
    <Card>
      <MDBox p={3}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <MDTypography variant="h6">Territory Comparison</MDTypography>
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
                  Territory :
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <Dropdown
                  placeholder="Select Territory"
                  options={territoryOptions}
                  selected={selectedTerritory}
                  onChange={handleTerritoryChange}
                  getOptionLabel={(option) => option?.name}
                  multiSelect
                  maxSelections={5}
                  selectionUnit="Territories"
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
                  selected={selectedYear?.id}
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
                salesReps={territoryOptions?.filter((territory) =>
                  selectedTerritory.includes(territory?.id)
                )}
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
                  No territory data available for the selected filters.
                </MDTypography>
              </MDBox>
            )}
          </Grid>
        </Grid>
      </MDBox>
    </Card>
  );
};

export default TerritoryHeatMap;
