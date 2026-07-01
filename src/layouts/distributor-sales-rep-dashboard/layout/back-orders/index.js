import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useUser } from "context/userContext";
import { useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";
import { useAsyncDebounce } from "react-table";

import { backOrdersTableData } from "layouts/distributor-sales-rep-dashboard/data/salesRepBackOrdersData";
import apiClient from "api-client";
import { handleSorting, Pagination, FILTERS, getDateRange } from "helper";
import useColumnClick from "hooks/useColumnClick";
import { CardContent } from "@mui/material";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const SalesRepBackOrders = ({ expandable = true }) => {
  const [backOrders, setBackOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [dateRange, setDateRange] = useState(getDateRange(FILTERS.last7days));

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { id } = useParams();
  const { getUserId } = useUser();
  const salesRepId = id ? id : getUserId();
  const navigate = useNavigate();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchSalesRepBackOrders();
  }, [sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchSalesRepBackOrders = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`short-order/${salesRepId}/sales-rep`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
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
            `short-order/sales-rep/${salesRepId}/summary`,
            {
              filterBy: { productId: `${rowData?.productId}` },
            }
          );
          return customerResponse.data || [];
        }
        case "customerName": {
          if (!rowData?.customerId) {
            return [];
          }
          const productResponse = await apiClient.get(
            `short-order/sales-rep/${salesRepId}/summary`,
            {
              filterBy: { customerId: `${rowData?.customerId}` },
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
    fetchSalesRepBackOrders();
  }, 300);

  const handleRowClick = (row) => {
    row?.id ? navigate(`/products/${row?.id}`) : navigate(`/products`);
  };

  return (
    <Card>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Back Orders"
          isExpandable={expandable}
          table={backOrders}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          canSearch={true}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchSalesRepBackOrders}
          meta={meta}
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
          onRowClick={handleRowClick}
          fetchSubRows={fetchColumnSubRows}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default SalesRepBackOrders;
