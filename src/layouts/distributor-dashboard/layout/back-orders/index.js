import { useState, useEffect } from "react";

import Card from "@mui/material/Card";
import { CardContent } from "@mui/material";
import { useAsyncDebounce } from "react-table";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { useUser } from "context/userContext";

import { backOrdersTableData } from "layouts/distributor-dashboard/data/tables/backOrdersTable";
import apiClient from "api-client";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import useColumnClick from "hooks/useColumnClick";
import Dropdown from "components/Dropdown";
import { USERS } from "api-client/endpoints";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const DistributorBackOrders = () => {
  const [backOrders, setBackOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [salesRepOptions, setSalesRepOptions] = useState([]);
  const [selectedSalesRep, setSelectedSalesRep] = useState([]);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { getAccountId, getDistributorId } = useUser();
  const accountId = getAccountId();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchDistributorBackOrders();
  }, [sortBy, sortOrder, entriesPerPage, selectedSalesRep, dateRange]);

  useEffect(() => {
    const fetchSalesReps = async () => {
      try {
        const { data } = await apiClient.get(`${USERS}/${accountId}/sales-rep`);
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

  const fetchDistributorBackOrders = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`short-order/distributor`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        filterBy: { salesRepIds: selectedSalesRep },
        ...dateRange,
        ...dateRange,
      });
      setBackOrders(backOrdersTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchColumnSubRows = async (rowData, columnId) => {
    try {
      showLoader(true);
      switch (columnId) {
        case "productName": {
          if (!rowData?.productId) {
            return [];
          }
          const customerResponse = await apiClient.get(
            `short-order/distributor/${getDistributorId()}/summary`,
            {
              filterBy: {
                salesRepIds: selectedSalesRep,
                productId: `${rowData?.productId}`,
              },
            }
          );
          return customerResponse.data || [];
        }
        case "customerName": {
          if (!rowData?.customerId) {
            return [];
          }
          const productResponse = await apiClient.get(
            `short-order/distributor/${getDistributorId()}/summary`,
            {
              filterBy: {
                salesRepIds: selectedSalesRep,
                customerId: `${rowData?.customerId}`,
              },
            }
          );
          return productResponse.data || [];
        }

        default:
          return [];
      }
    } catch (error) {
      console.error(`Error fetching subrows for ${columnId}:`, error);
      return [];
    } finally {
      showLoader(false);
    }
  };
  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBackOrders();
  };

  const debounceFetchBackOrders = useAsyncDebounce(() => {
    fetchDistributorBackOrders();
  }, 300);

  return (
    <Card>
      <MDBox display="flex" justifyContent="flex-end" alignItems="center" p={3}>
        <MDBox display="flex" alignItems="center" gap={1}>
          <MDTypography variant="h6" width="8rem" textAlign="right">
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
      </MDBox>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <PaginatedDataTableWithAccordion
            name="Back Orders"
            table={backOrders}
            isExpandable
            showTotalEntries={true}
            isSorted={true}
            noEndBorder
            canSearch={true}
            onSearch={handleSearchChange}
            onSortChange={handleSortChange}
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            fetchData={fetchDistributorBackOrders}
            meta={meta}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
            fetchSubRows={fetchColumnSubRows}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
          />
        </CardContent>
      </Card>
    </Card>
  );
};

export default DistributorBackOrders;
