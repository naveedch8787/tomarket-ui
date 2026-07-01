import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent } from "@mui/material";

import { salesRepBrandDetailsData } from "layouts/distributor-dashboard/data/tables/salesRepBrandDetails";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import useColumnClick from "hooks/useColumnClick";
import apiClient from "api-client";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const SalesRepsBrands = ({ heatMapDateRange = defaultTimeFrame }) => {
  const [brandDetails, setBrandDetails] = useState({ columns: [], rows: [] });
  const { id } = useParams();
  const { showLoader } = useLoader();
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(heatMapDateRange);

  const { handleColumnClick, columnRedirects } = useColumnClick();

  useEffect(() => {
    fetchSalesRepsBrandDetails();
  }, [id, sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchSalesRepsBrandDetails = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`sales-rep/${id}/brand-details`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });

      setBrandDetails(salesRepBrandDetailsData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProductSaleRepBrandDetails();
  };

  const debounceFetchProductSaleRepBrandDetails = useAsyncDebounce(() => {
    fetchSalesRepsBrandDetails();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Brands"
          table={brandDetails}
          showTotalEntries={true}
          isSorted={true}
          noEndBorder
          canSearch={true}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchSalesRepsBrandDetails}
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
export default SalesRepsBrands;
