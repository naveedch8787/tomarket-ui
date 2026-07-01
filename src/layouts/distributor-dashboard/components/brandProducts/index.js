import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "@mui/material";

import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";

import { brandProductsTableData } from "layouts/distributor-dashboard/data/tables/brandProductsData";
import { handleSorting, Pagination } from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { useLoader } from "context/loaderContext";
import { defaultTimeFrame } from "helper";

const BrandProducts = () => {
  const { id } = useParams();
  const [products, setProducts] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const [filters] = useState([
    { id: "1", name: "All Products" },
    { id: "2", name: "Parent Products" },
  ]);
  const [filterValue, setFilterValue] = useState({ id: "1", name: "All Products" });
  const navigate = useNavigate();

  const { getDistributorId } = useUser();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchProductsByBrandId();
  }, [id, entriesPerPage, sortBy, sortOrder, filterValue, dateRange]);

  const fetchProductsByBrandId = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`distributors/${getDistributorId()}/products-by-brand/${id}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(filterValue ? { filter: filterValue.name } : {}),
        sortBy,
        sortOrder,
        ...dateRange,
      });
      setProducts(brandProductsTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBrandProducts();
  };

  const handleRowClick = (row) => {
    row?.id ? navigate(`/products/${row?.id}`) : navigate(`/products`);
  };

  const debounceFetchBrandProducts = useAsyncDebounce(() => {
    fetchProductsByBrandId();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleFilterChange = (value) => setFilterValue(value);

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <MDBox mb={1} display="flex" justifyContent="space-between" alignItems="center">
          <div />
          <Dropdown options={filters} onChange={handleFilterChange} />
        </MDBox>

        <PaginatedDataTableWithAccordion
          name="Products"
          table={products}
          isSorted={true}
          showTotalEntries={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchProductsByBrandId}
          meta={meta}
          canSearch
          onRowClick={handleRowClick}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default BrandProducts;
