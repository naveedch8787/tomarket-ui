import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "@mui/material";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";

import { brandBackOrdersTableData } from "layouts/distributor-dashboard/data/tables/brandBackOrdersData";
import { handleSorting, Pagination, getDateRange, FILTERS } from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import useColumnClick from "hooks/useColumnClick";
import { useLoader } from "context/loaderContext";

const BrandBackOrders = () => {
  const { id } = useParams();
  const [backOrders, setBackOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(getDateRange(FILTERS.last7days));

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { getDistributorId } = useUser();
  const navigate = useNavigate();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchBackOrdersByBrandId();
  }, [id, entriesPerPage, sortBy, sortOrder, dateRange]);

  const fetchBackOrdersByBrandId = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`short-order/${getDistributorId()}/distributor-brand/${id}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });
      setBackOrders(brandBackOrdersTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBrandBackOrders();
  };

  const debounceFetchBrandBackOrders = useAsyncDebounce(() => {
    fetchBackOrdersByBrandId();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleRowClick = (row) => {
    row?.id ? navigate(`/products/${row?.id}`) : navigate(`/products`);
  };

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Back-Orders"
          table={backOrders}
          isSorted={true}
          showTotalEntries={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchBackOrdersByBrandId}
          meta={meta}
          canSearch
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
          onRowClick={handleRowClick}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default BrandBackOrders;
