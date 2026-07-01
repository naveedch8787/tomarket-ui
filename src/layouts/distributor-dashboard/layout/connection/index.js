import { useState, useEffect } from "react";
import { toast } from "react-toastify";

import { Grid, Card, Switch } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { connectedBrandTable } from "layouts/distributor-dashboard/data/tables/connectedBrandTable/connectedBrandTable";

import DataTable from "muiComponents/Tables/DataTable";

import apiClient from "api-client";
import { CONNECTIONS_DISTRIBUTORS, DISTRIBUTOR_TOGGLE_SHOW_PRICE } from "api-client/endpoints";

const Connection = () => {
  const [connectionDetails, setConnectionDetails] = useState({ columns: [], rows: [] });
  const [showPrices, setShowPrices] = useState(false);

  useEffect(() => {
    fetchConnectionDetails();
  }, []);

  const fetchConnectionDetails = async () => {
    try {
      const {
        data: { showPrice, connections },
      } = await apiClient.get(CONNECTIONS_DISTRIBUTORS);
      if (showPrice) setShowPrices(showPrice);
      setConnectionDetails(connectedBrandTable(connections));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleTogglePrices = async () => {
    try {
      const newStatus = !showPrices;
      setShowPrices(newStatus);
      await apiClient.patch(DISTRIBUTOR_TOGGLE_SHOW_PRICE, {
        showPrice: newStatus,
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  return (
    <MDBox py={3}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={12} lg={12}>
          <Card>
            <MDBox display="flex" justifyContent="space-between" p={3}>
              <MDTypography variant="h5" gutterBottom>
                Connected Brands
              </MDTypography>
              <MDBox display="flex" alignItems="center">
                <MDTypography variant="h6">Show Prices</MDTypography>
                <Switch checked={showPrices} onChange={handleTogglePrices} />
              </MDBox>
            </MDBox>
            <MDBox>
              <DataTable
                table={connectionDetails}
                showTotalEntries={true}
                isSorted={false}
                noEndBorder
                entriesPerPage={false}
              />
            </MDBox>
          </Card>
        </Grid>
      </Grid>
    </MDBox>
  );
};

export default Connection;
