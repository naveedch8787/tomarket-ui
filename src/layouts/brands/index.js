import { useState, useEffect } from "react";
import Card from "@mui/material/Card";
import { Grid } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import MDTabs from "components/MDTabs";
import brandsData from "./brandsData";
import connectionRequestsData from "./connectionRequestsData";
import apiClient from "api-client";
import { CONNECTIONS_NON_CONNECTED_BRANDS, CONNECTIONS_BRAND_REQUEST } from "api-client/endpoints";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { Pagination } from "helper";

const Brands = () => {
  const [activeTab, setActiveTab] = useState("brands");
  const [brandsTableData, setBrandsTableData] = useState({
    columns: [],
    rows: [],
  });
  const [connectionRequestsTableData, setConnectionRequestsTableData] = useState({
    columns: [],
    rows: [],
  });
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [meta, setMeta] = useState();

  const isBrand = activeTab === "brands";

  const tabs = [
    { heading: "All Brands", accessor: "brands" },
    { heading: "Brands' Requests", accessor: "request_by_brand" },
  ];

  useEffect(() => {
    fetchBrands();
  }, [sortBy, sortOrder, entriesPerPage]);

  useEffect(() => {
    if (activeTab !== "brands") {
      setBrandsTableData({
        columns: [],
        rows: [],
      });
      fetchConnectionRequests();
    } else {
      setConnectionRequestsTableData({
        columns: [],
        rows: [],
      });
      setEntriesPerPage(Pagination.DefaultLimit);
      fetchBrands();
    }
  }, [activeTab, entriesPerPage]);

  const fetchBrands = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(CONNECTIONS_NON_CONNECTED_BRANDS, {
        page,
        limit,
        sortBy,
        sortOrder,
      });
      setBrandsTableData(brandsData(data));
      setMeta(metaData);
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchConnectionRequests = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const state = "request_by_brand";
      const columnList = ["name", "request"];
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(CONNECTIONS_BRAND_REQUEST, {
        state,
        page,
        limit,
      });
      setConnectionRequestsTableData(connectionRequestsData(data, columnList, true));
      setMeta(metaData);
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };
  return (
    <Card>
      <Grid container p={3}>
        <Grid item xs={12} lg={6} display="flex" alignItems="center">
          <MDBox>
            <MDTypography variant="h6" gutterBottom>
              Brands
            </MDTypography>
          </MDBox>
        </Grid>
        <Grid item xs={12} lg={6}>
          <MDTabs tabs={tabs} setActiveTab={setActiveTab} />
        </Grid>
      </Grid>
      <MDBox>
        <PaginatedDataTable
          name={isBrand ? "brands" : "connections"}
          table={isBrand ? brandsTableData : connectionRequestsTableData}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          meta={meta}
          onSortChange={handleSortChange}
          fetchData={isBrand ? fetchBrands : fetchConnectionRequests}
        />
      </MDBox>
    </Card>
  );
};

export default Brands;
