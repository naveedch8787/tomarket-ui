import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTabs from "components/MDTabs";
import { CardContent, Grid } from "@mui/material";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";

import apiClient from "api-client";
import { Pagination } from "helper";
import { useUser } from "context/userContext";
import useColumnClick from "hooks/useColumnClick";
import { tableExternalOrderData, tableFilesData } from "./data";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";
import { defaultTimeFrame } from "helper";

const tabs = [
  { heading: "Orders", accessor: "orders" },
  { heading: "Files", accessor: "files" },
];

const getSortingParamsByActiveTab = (activeTab, { sortBy, sortOrder }) => {
  if (activeTab === "orders") {
    if (["productName", "customerName", "quantity", "orderDate", "repName"].includes(sortBy)) {
      return { sortBy, sortOrder };
    }
    return { sortBy: "orderDate", sortOrder: "DESC" };
  }
  if (activeTab === "files") {
    if (["displayName", "createdAt", "downloadLink"].includes(sortBy)) {
      return { sortBy, sortOrder };
    }
    return { sortBy: "createdAt", sortOrder: "DESC" };
  }
  return {};
};

const ExternalOrders = () => {
  const [externalOrderData, setExternalOrderData] = useState({ columns: [], rows: [] });
  const [filesData, setFilesData] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState("DESC");
  const [activeTab, setActiveTab] = useState("orders");
  const [salesRepOptions, setSalesRepOptions] = useState([]);
  const [selectedSalesRep, setSelectedSalesRep] = useState([]);

  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const { getAccountId } = useUser();
  const accountId = getAccountId();
  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { showLoader } = useLoader();

  const fetchDate = () => {
    if (activeTab === "orders") {
      fetchExternalOrderData();
    } else {
      fetchFilesData();
    }
  };

  useEffect(() => {
    const fetchSalesReps = async () => {
      try {
        const { data } = await apiClient.get(`users/${accountId}/sales-rep`);
        const reps = data?.map((rep) => ({
          id: rep?.id,
          name: rep?.userName,
        }));
        setSalesRepOptions(reps);
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      }
    };

    fetchSalesReps();
  }, [accountId]);

  useEffect(fetchDate, [activeTab, sortBy, sortOrder, selectedSalesRep, entriesPerPage, dateRange]);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetch();
  };

  const debounceFetch = useAsyncDebounce(fetchDate, 300);

  const fetchExternalOrderData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const sortingParams = getSortingParamsByActiveTab(activeTab, { sortBy, sortOrder });
      const {
        data: { data, meta: metaData },
      } = await apiClient.get("public/external-orders", {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...sortingParams,
        filterBy: { salesRep: selectedSalesRep },
        ...dateRange,
      });
      setExternalOrderData(tableExternalOrderData(data));
      setMeta(metaData);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchFilesData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const sortingParams = getSortingParamsByActiveTab(activeTab, { sortBy, sortOrder });
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`content/${accountId}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...sortingParams,
        fileType: "external_order",
      });
      setFilesData(tableFilesData(data));
      setMeta(metaData);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  const isOrdersTab = activeTab === "orders";

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item xs={12} md={6}>
            <div />
          </Grid>
          <Grid item xs={12} md={6} display="flex" justifyContent="end" alignItems="center">
            {isOrdersTab && (
              <MDBox display="flex" alignItems="center">
                <MDTypography variant="h6" width="7rem">
                  Filter by:
                </MDTypography>
                <Dropdown
                  placeholder="Select Sales Rep"
                  options={salesRepOptions}
                  selected={selectedSalesRep}
                  onChange={setSelectedSalesRep}
                  getOptionLabel={(option) => option?.name}
                  multiSelect
                  maxSelections={5}
                  selectionUnit="Reps"
                />
              </MDBox>
            )}
            <MDTabs
              tabs={tabs}
              setActiveTab={(tab) => {
                setSearchValue("");
                setSortBy(undefined);
                setActiveTab(tab);
              }}
            />
          </Grid>
        </Grid>
      </MDBox>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name={activeTab === "orders" ? "Orders" : "Files"}
          isExpandable
          table={isOrdersTab ? externalOrderData : filesData}
          showTotalEntries={true}
          isSorted={true}
          onSortChange={handleSortChange}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          canSearch={true}
          fetchData={isOrdersTab ? fetchExternalOrderData : fetchFilesData}
          meta={meta}
          onSearch={handleSearchChange}
          searchValue={searchValue}
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default ExternalOrders;
