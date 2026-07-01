import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";
import { useLoader } from "context/loaderContext";
import useColumnClick from "hooks/useColumnClick";

import { Card, CardContent } from "@mui/material";

import { orderHistoryTable } from "layouts/distributor-dashboard/data/tables/orderHistoryTable/orderHistoryTable";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import apiClient from "api-client";
import { DISTRIBUTOR_CUSTOMERS } from "api-client/endpoints";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useUser } from "context/userContext";

const CustomerOrderHistory = () => {
  const { id } = useParams();
  const { showLoader } = useLoader();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();
  const [orders, setOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const { handleColumnClick, columnRedirects } = useColumnClick();

  useEffect(() => {
    fetchCustomerOrderHistory();
  }, [id, sortBy, sortOrder, entriesPerPage, dateRange, searchValue]);

  const fetchCustomerOrderHistory = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`${DISTRIBUTOR_CUSTOMERS}/${id}/order-history`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...dateRange,
      });

      setOrders(orderHistoryTable(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopCustomersByProduct = async (rowData, expandedColumnName) => {
    try {
      showLoader(true);

      const productId = rowData?.productId;
      const { data } = await apiClient.get(
        `products/${productId}/top-customers/distributor/${distributorId}`
      );

      return data || [];
    } catch (error) {
      console.error(`Failed to fetch top customers for product: `, error);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchCustomerOrderHistory();
  };

  const debounceFetchCustomerOrderHistory = useAsyncDebounce(() => {
    fetchCustomerOrderHistory();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Order History"
          table={orders}
          isSorted={true}
          showTotalEntries={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchCustomerOrderHistory}
          meta={meta}
          canSearch
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
          fetchSubRows={fetchTopCustomersByProduct}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default CustomerOrderHistory;
