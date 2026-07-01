import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";
import { useAsyncDebounce } from "react-table";
import MDBox from "components/MDBox";
import { useUser } from "context/userContext";
import useColumnClick from "hooks/useColumnClick";

import { productsTableAccountData } from "layouts/distributor-dashboard/data/tables/productsTable";
import apiClient from "api-client";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import { useLoader } from "context/loaderContext";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { CardContent } from "@mui/material";

const DistributorProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState({ columns: [], rows: [] });
  const [subTable, setSubTable] = useState({ subColumns: [], subRows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const [searchValue, setSearchValue] = useState("");
  const { handleColumnClick, columnRedirects } = useColumnClick();

  const { getDistributorId } = useUser();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchDistributorProducts();
  }, [sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchDistributorProducts = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`distributors/${getDistributorId()}/products`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...dateRange,
      });
      setProducts(productsTableAccountData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopCustomersByProduct = async (rowData) => {
    try {
      showLoader(true);
      const productId = rowData?.id;
      const { data } = await apiClient.get(
        `products/${productId}/top-customers/distributor/${getDistributorId()}`
      );

      const { subColumns } = productsTableAccountData();
      const formattedSubRows = productsTableAccountData().subRows(data);

      setSubTable({ subColumns, subRows: formattedSubRows });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch top customers for product ${productId}:`, error);
      return { subColumns: [], subRows: [] };
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchDistributorProducts();
  }, 300);

  const handleRowClick = (row) => navigate(`/products/${row?.id}`);

  return (
    <Card>
      <CardContent>
        <MDBox>
          <PaginatedDataTableWithAccordion
            name="Products"
            table={products}
            showTotalEntries={true}
            isSorted={true}
            noEndBorder
            canSearch={true}
            onSearch={handleSearchChange}
            onSortChange={handleSortChange}
            onRowClick={handleRowClick}
            entriesPerPage={true}
            onEntriesPerPageChange={setEntriesPerPage}
            fetchData={fetchDistributorProducts}
            meta={meta}
            isExpandable={true}
            subColumns={subTable?.subColumns}
            fetchSubRows={fetchTopCustomersByProduct}
            hasSubTable
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
          />
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default DistributorProducts;
