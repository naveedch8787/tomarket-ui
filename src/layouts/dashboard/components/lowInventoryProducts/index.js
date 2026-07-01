import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import apiClient from "api-client";
import { PRODUCTS_LOW_INVENTORY } from "api-client/endpoints";
import { tableLowInventoryData } from "./lowInventoryTable";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { handleSorting, Pagination } from "helper";
import { useFunText } from "hooks/useFunText";

const LowInventoryProducts = () => {
  const [lowInventoryProducts, setLowInventoryProducts] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const navigate = useNavigate();
  const { getFunText } = useFunText();

  const columnNameMapping = {
    productName: "displayName",
  };

  useEffect(() => {
    fetchLowInventoryProducts();
  }, [sortBy, sortOrder, entriesPerPage]);

  const fetchLowInventoryProducts = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      const endpoint = PRODUCTS_LOW_INVENTORY;
      const {
        data: { data: inventoryData, meta: metaData },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        sortBy,
        sortOrder,
        ...(searchValue ? { search: searchValue } : {}),
      });
      setLowInventoryProducts(inventoryData);
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleRowClick = (row) => navigate(`/Products/${row?.id}`);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(
      columnId,
      sortDirection,
      sortBy,
      sortOrder,
      setSortBy,
      setSortOrder,
      columnNameMapping
    );

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchLowInventoryProducts();
  }, 300);

  const tableData = tableLowInventoryData(lowInventoryProducts);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            {getFunText("dashboard.lowInventoryProducts")}
          </MDTypography>
        </MDBox>
        <MDBox>
          {meta?.totalItems > 0 ? (
            <MDTypography variant="h6" color="error" fontWeight="bold">
              {meta?.totalItems} {meta?.totalItems === 1 ? "Product" : "Products"} Low on Inventory
            </MDTypography>
          ) : (
            <MDTypography variant="h6" color="success" fontWeight="bold">
              No product low in inventory
            </MDTypography>
          )}
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="products"
          table={tableData}
          showTotalEntries={true}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          isSorted={true}
          onSortChange={handleSortChange}
          onRowClick={handleRowClick}
          canSearch={true}
          noEndBorder
          fetchData={fetchLowInventoryProducts}
          onSearch={handleSearchChange}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default LowInventoryProducts;
