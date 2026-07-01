import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent } from "@mui/material";

import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { brandCustomersTableData } from "layouts/distributor-dashboard/data/tables/brandCustomersData";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import useColumnClick from "hooks/useColumnClick";
import { useLoader } from "context/loaderContext";

const BrandCustomers = () => {
  const { id } = useParams();
  const [customers, setCustomers] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const { getDistributorId } = useUser();
  const { columnRedirects, handleColumnClick } = useColumnClick();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchCustomersByBrandId();
  }, [id, entriesPerPage, sortBy, sortOrder, dateRange]);

  const fetchCustomersByBrandId = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`distributors/${getDistributorId()}/customers-by-brand/${id}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });
      setCustomers(brandCustomersTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBrandCustomers();
  };

  const debounceFetchBrandCustomers = useAsyncDebounce(() => {
    fetchCustomersByBrandId();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Customers"
          table={customers}
          isSorted={true}
          showTotalEntries={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchCustomersByBrandId}
          meta={meta}
          canSearch
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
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

export default BrandCustomers;
