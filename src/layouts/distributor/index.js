import { useState, useEffect, useRef } from "react";
import { useAsyncDebounce } from "react-table";
import Card from "@mui/material/Card";
import { Grid } from "@mui/material";

import MDBox from "components/MDBox";
import MDTabs from "components/MDTabs";
import MDTypography from "components/MDTypography";
import distributorsTableData from "./distributorData/index";
import connectionRequestsData from "layouts/brands/connectionRequestsData";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import apiClient from "api-client";
import { CONNECTIONS_BRAND, CONNECTIONS_NON_CONNECTED_DISTRIBUTORS } from "api-client/endpoints";
import { handleSorting, Pagination } from "helper";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const Distributor = () => {
  const [activeTab, setActiveTab] = useState("confirmed");
  const [nonConnectedDistributorsData, setNonConnectedDistributorsData] = useState({
    columns: [],
    rows: [],
  });
  const [confirmedData, setConfirmedData] = useState({ columns: [], rows: [] });
  const [requestByDistributorData, setRequestByDistributorData] = useState({
    columns: [],
    rows: [],
  });
  const [meta, setMeta] = useState();
  const [distributorMeta, setDistributorMeta] = useState();
  const [nonConnectedMeta, setNonConnectedMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);

  const [requestEntriesPerPage, setRequestEntriesPerPage] = useState(defaultEntries);
  const [confirmedEntriesPerPage, setConfirmedEntriesPerPage] = useState(defaultEntries);

  const prevSortBy = useRef(sortBy);
  const prevSortOrder = useRef(sortOrder);
  const { showLoader } = useLoader();

  useEffect(() => {
    if (prevSortBy.current !== sortBy || prevSortOrder.current !== sortOrder) {
      confirmedDistributor();
      prevSortBy.current = sortBy;
      prevSortOrder.current = sortOrder;
    }
  }, [sortBy, sortOrder, confirmedEntriesPerPage]);

  useEffect(() => {
    if (activeTab === "distributors") {
      setRequestByDistributorData({
        columns: [],
        rows: [],
      });
      fetchNonConnectedDistributors();
      setRequestEntriesPerPage(defaultEntries);
      setConfirmedEntriesPerPage(defaultEntries);
    } else if (activeTab === "confirmed") {
      setNonConnectedDistributorsData({
        columns: [],
        rows: [],
      });
      confirmedDistributor();
      requestByDistributor();
      setEntriesPerPage(defaultEntries);
    }
  }, [activeTab, entriesPerPage, requestEntriesPerPage, confirmedEntriesPerPage]);

  const tabs = [
    { heading: "My Distributors", accessor: "confirmed" },
    { heading: "All Distributors", accessor: "distributors" },
  ];

  const fetchNonConnectedDistributors = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: nonConnectedMeta },
      } = await apiClient.get(CONNECTIONS_NON_CONNECTED_DISTRIBUTORS, {
        page,
        limit,
        search: searchValue || undefined,
      });
      setNonConnectedDistributorsData(distributorsTableData(data));
      setNonConnectedMeta(nonConnectedMeta);
    } catch (error) {
      console.log(error?.message);
    } finally {
      showLoader(false);
    }
  };

  const confirmedDistributor = async (
    page = Pagination.DefaultPage,
    limit = confirmedEntriesPerPage
  ) => {
    try {
      showLoader(true);
      const state = "confirmed";
      const columnList = [
        "name",
        "state",
        "noOfCustomers",
        "totalOrders",
        "noOfProducts",
        "request",
      ];
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(CONNECTIONS_BRAND + `/${state}`, {
        page,
        limit,
        search: searchValue || undefined,
        sortBy,
        sortOrder,
      });
      setConfirmedData(connectionRequestsData(data, columnList));
      setMeta(metaData);
    } catch (error) {
      console.log(error?.message || error?.response?.data?.message);
    } finally {
      showLoader(false);
    }
  };

  const requestByDistributor = async (
    page = Pagination.DefaultPage,
    limit = requestEntriesPerPage
  ) => {
    try {
      showLoader(true);
      const state = "request_by_distributor";
      const columnList = ["name", "request"];
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(CONNECTIONS_BRAND + `/${state}`, {
        page,
        limit,
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
      });
      const formattedData = data?.map((item) => ({
        id: item.id,
        name: item.distributor?.name || "N/A",
        state: item.state,
        accountState: null,
        totalBuyers: 0,
        totalProducts: 0,
        totalOrders: 0,
      }));
      setRequestByDistributorData(connectionRequestsData(formattedData, columnList));
      setDistributorMeta(metaData);
    } catch (error) {
      console.log(error?.message || error?.response?.data?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetch();
  };

  const debounceFetch = useAsyncDebounce(() => {
    activeTab === "distributors" ? fetchNonConnectedDistributors() : confirmedDistributor();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleActiveTab = (value) => {
    setActiveTab(value);
    setSearchValue("");
  };

  return (
    <>
      <Card>
        <MDBox p={3}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <MDTypography variant="h6" gutterBottom>
                Distributors
              </MDTypography>
            </Grid>
            <Grid item xs={12} md={6}>
              <MDTabs tabs={tabs} setActiveTab={handleActiveTab} />
            </Grid>
          </Grid>
        </MDBox>
        <MDBox>
          {activeTab === "distributors" && (
            <PaginatedDataTable
              table={nonConnectedDistributorsData}
              showTotalEntries={true}
              isSorted={false}
              noEndBorder
              showCheckbox={false}
              entriesPerPage={true}
              onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
              canSearch={true}
              onSearch={handleSearchChange}
              fetchData={fetchNonConnectedDistributors}
              meta={nonConnectedMeta}
            />
          )}
          {activeTab === "confirmed" && (
            <PaginatedDataTable
              name="distributors"
              table={confirmedData}
              showTotalEntries={true}
              isSorted={true}
              noEndBorder
              showCheckbox={false}
              entriesPerPage={true}
              onEntriesPerPageChange={(value) => setConfirmedEntriesPerPage(value)}
              canSearch={true}
              onSearch={handleSearchChange}
              fetchData={confirmedDistributor}
              meta={meta}
              onSortChange={handleSortChange}
            />
          )}
        </MDBox>
      </Card>
      {activeTab === "confirmed" && requestByDistributorData?.rows?.length > 0 && (
        <Grid item xs={12} lg={6} mt={3}>
          <Card>
            <MDBox p={3}>
              <MDTypography variant="h6" gutterBottom>
                Distributor Requests
              </MDTypography>
              <PaginatedDataTable
                name="distributor requests"
                table={requestByDistributorData}
                showTotalEntries={true}
                isSorted={false}
                noEndBorder
                showCheckbox={false}
                entriesPerPage={true}
                onEntriesPerPageChange={(value) => setRequestEntriesPerPage(value)}
                fetchData={requestByDistributor}
                meta={distributorMeta}
              />
            </MDBox>
          </Card>
        </Grid>
      )}
    </>
  );
};

export default Distributor;
