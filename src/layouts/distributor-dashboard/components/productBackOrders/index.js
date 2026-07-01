import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

import Card from "@mui/material/Card";
import { CardContent } from "@mui/material";
import { useAsyncDebounce } from "react-table";

import { useUser } from "context/userContext";
import { productBackOrdersTableData } from "layouts/distributor-dashboard/data/tables/productBackOrdersData";
import apiClient from "api-client";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import useColumnClick from "hooks/useColumnClick";

const DistributorProductBackOrders = () => {
  const { id } = useParams();
  const { getDistributorId } = useUser();
  const [backOrders, setBackOrders] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const { showLoader } = useLoader();
  const { handleColumnClick, columnRedirects } = useColumnClick();

  const distributorId = getDistributorId();

  useEffect(() => {
    fetchDistributorProductBackOrders();
  }, [sortBy, sortOrder, entriesPerPage, dateRange, searchValue]);

  const fetchDistributorProductBackOrders = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`short-order/distributor/${distributorId}/product/${id}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...dateRange,
      });
      setBackOrders(productBackOrdersTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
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
    fetchDistributorProductBackOrders();
  }, 300);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Back Orders"
          table={backOrders}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          canSearch={true}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchDistributorProductBackOrders}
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

export default DistributorProductBackOrders;
