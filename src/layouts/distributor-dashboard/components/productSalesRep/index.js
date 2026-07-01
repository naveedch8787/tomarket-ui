import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent } from "@mui/material";

import { useUser } from "context/userContext";
import { salesRepDataTable } from "layouts/distributor-dashboard/data/tables/productSaleRepsTable";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import useColumnClick from "hooks/useColumnClick";
import apiClient from "api-client";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const ProductSalesReps = () => {
  const [salesReps, setSalesReps] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const { id } = useParams();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();
  const { showLoader } = useLoader();
  const { handleColumnClick, columnRedirects } = useColumnClick();

  useEffect(() => {
    fetchProductSalesReps();
  }, [id, sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchProductSalesReps = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`distributors/${distributorId}/product/${id}/sales-reps`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });

      setSalesReps(salesRepDataTable(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProductSaleReps();
  };

  const debounceFetchProductSaleReps = useAsyncDebounce(() => {
    fetchProductSalesReps();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Product Sales Reps"
          table={salesReps}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          canSearch={true}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchProductSalesReps}
          meta={meta}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
        />
      </CardContent>
    </Card>
  );
};
export default ProductSalesReps;
