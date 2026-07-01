import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent } from "@mui/material";

import { useUser } from "context/userContext";
import { ProductOrderHistoryTable } from "layouts/distributor-dashboard/data/tables/productOrderHistoryTable";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import apiClient from "api-client";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const ProductOrderHistory = () => {
  const [orders, setOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const { id } = useParams();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();
  const navigate = useNavigate();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchProductOrderHistory();
  }, [id, sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchProductOrderHistory = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`distributors/${distributorId}/products/${id}/customers`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });

      setOrders(ProductOrderHistoryTable(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProductOrderHistory();
  };

  const debounceFetchProductOrderHistory = useAsyncDebounce(() => {
    fetchProductOrderHistory();
  }, 300);

  const handleRowClick = (rowData) => {
    rowData?.id ? navigate(`/customers/${rowData?.id}`) : navigate(`/customers`);
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Product Orders"
          table={orders}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          canSearch={true}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchProductOrderHistory}
          meta={meta}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
          onRowClick={handleRowClick}
        />
      </CardContent>
    </Card>
  );
};
export default ProductOrderHistory;
