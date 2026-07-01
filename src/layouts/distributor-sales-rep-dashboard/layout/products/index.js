import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";
import { CardContent } from "@mui/material";

import MDBox from "components/MDBox";
import { useUser } from "context/userContext";
import { productsTableAccountData } from "layouts/distributor-sales-rep-dashboard/data/salesRepProductsData";
import apiClient from "api-client";
import { Pagination } from "helper";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import useColumnClick from "hooks/useColumnClick";
import { defaultTimeFrame } from "helper";

const SalesRepProducts = ({ expandable = true }) => {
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

  const { getUserId } = useUser();
  const { id } = useParams();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchSalesRepProducts();
  }, [sortBy, sortOrder, dateRange, entriesPerPage]);

  const fetchSalesRepProducts = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`sales-rep/${id ? id : getUserId()}/products`, {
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
        `products/${productId}/top-customers/salesRep/${getUserId()}`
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

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchSalesRepProducts();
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
            fetchData={fetchSalesRepProducts}
            meta={meta}
            isExpandable={expandable}
            subColumns={expandable ? subTable?.subColumns : []}
            fetchSubRows={expandable ? fetchTopCustomersByProduct : undefined}
            hasSubTable={expandable}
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

export default SalesRepProducts;
