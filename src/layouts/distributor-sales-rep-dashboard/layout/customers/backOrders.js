import { useState, useEffect } from "react";
import { useAsyncDebounce } from "react-table";
import { useParams } from "react-router-dom";
import useColumnClick from "hooks/useColumnClick";

import Card from "@mui/material/Card";
import { CardContent } from "@mui/material";

import { useUser } from "context/userContext";
import { handleSorting, Pagination, getDateRange, FILTERS } from "helper";
import apiClient from "api-client";
import { customerBackOrdersTableData } from "layouts/distributor-sales-rep-dashboard/data/customerBackOrdersTable";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";

const CustomerBackOrders = () => {
  const [customerBackOrders, setCustomerBackOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [dateRange, setDateRange] = useState(getDateRange(FILTERS.last7days));

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { getUserId } = useUser();
  const { id } = useParams();

  useEffect(() => {
    fetchSalesRepCustomerBackOrders();
  }, [sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchSalesRepCustomerBackOrders = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      const {
        data: { data, meta },
      } = await apiClient.get(`short-order/${getUserId()}/sales-rep/${id}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...dateRange,
      });
      setCustomerBackOrders(customerBackOrdersTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    }
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchSalesRepCustomerBackOrders();
  };

  const debounceFetchSalesRepCustomerBackOrders = useAsyncDebounce(() => {
    fetchSalesRepCustomerBackOrders();
  }, 300);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Back Orders"
          table={customerBackOrders}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          canSearch={true}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchSalesRepCustomerBackOrders}
          onSearch={handleSearchChange}
          meta={meta}
          onSortChange={handleSortChange}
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

export default CustomerBackOrders;
