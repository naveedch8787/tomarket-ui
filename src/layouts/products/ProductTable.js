import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";
import { useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import Dropdown from "components/Dropdown";

import AddProductModal from "./components/Modals/addProductModal";
import { useUser } from "context/userContext";
import { handleSorting, Pagination } from "helper";
import { tableProductData } from "./data";
import { PRODUCTS, PRODUCTS_UPLOAD } from "api-client/endpoints";
import apiClient from "api-client";
import useColumnClick from "hooks/useColumnClick";
import { useLoader } from "context/loaderContext";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const ProductTable = ({ isBrand = false, brandId = null }) => {
  const [uploadFile, setUploadFile] = useState();
  const [productData, setProductData] = useState({ columns: [], rows: [] });
  const [subTable, setSubTable] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [openAddModal, setOpenAddModal] = useState(false);
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);
  const [dateRange, setDateRange] = useState(defaultDateRange);

  const { handleColumnClick, columnRedirects } = useColumnClick();

  const [filters] = useState([
    { id: "1", name: "All Products" },
    { id: "2", name: "Parent Products" },
  ]);
  const [filterValue, setFilterValue] = useState({ id: "1", name: "All Products" });

  const { getBrandId } = useUser();
  const currentBrandId = getBrandId();
  const { showLoader } = useLoader();
  const prevSortBy = useRef(sortBy);
  const prevSortOrder = useRef(sortOrder);
  const navigate = useNavigate();

  useEffect(() => {
    if (prevSortBy.current !== sortBy || prevSortOrder.current !== sortOrder) {
      fetchProducts();
      prevSortBy.current = sortBy;
      prevSortOrder.current = sortOrder;
    }
  }, [dateRange, sortBy, sortOrder, entriesPerPage]);

  useEffect(() => {
    fetchProducts();
  }, [dateRange, filterValue, entriesPerPage]);

  const columnNameMapping = {
    productName: "displayName",
    price: "price",
  };

  const handleSortChange = (columnId, sortDirection) => {
    handleSorting(
      columnId,
      sortDirection,
      sortBy,
      sortOrder,
      setSortBy,
      setSortOrder,
      columnNameMapping
    );
  };

  const fetchTopCustomersByProduct = async (rowData) => {
    try {
      showLoader(true);
      const productId = rowData?.id;
      const { data } = await apiClient.get(
        `products/${productId}/top-customers/brand/${currentBrandId}`
      );

      const { subColumns, subRows } = tableProductData([{ topCustomers: data }]);
      const formattedSubRows = subRows({ topCustomers: data });

      setSubTable({ subColumns, subRows: formattedSubRows });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch top customers for product ${productId}:`, error);
      return { subColumns: [], subRows: [] };
    } finally {
      showLoader(false);
    }
  };

  const fetchProducts = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      let queryParams = {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
        ...(filterValue ? { filter: filterValue.name } : {}),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...(currentBrandId ? dateRange : {}),
      };

      const useBrand = isBrand || currentBrandId;
      const endpoint = useBrand ? `products/brand/${brandId || currentBrandId}` : PRODUCTS;

      const {
        data: { data = [], meta = {} },
      } = await apiClient.get(endpoint, queryParams);

      setProductData(tableProductData(data, filterValue.name === "All Products", !!currentBrandId));
      setMeta(meta);
    } catch (error) {
      console.error(error?.message || error?.response?.data?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleRowClick = (rowData) => {
    rowData?.id
      ? navigate(`/products/${rowData?.id}`, {
          state: { brandId: rowData?.brandId ?? brandId, distributorId: rowData?.distributorId },
        })
      : navigate(`/products`);
  };

  const handleAddProduct = async (name) => {
    try {
      await apiClient.post(PRODUCTS, {
        name,
        type: "parent",
      });

      toast.success(`Product "${name}" added successfully!`);
      fetchProducts();
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setOpenAddModal(false);
    }
  };

  const handleAddModal = () => setOpenAddModal(true);

  const handleModalClose = () => setOpenAddModal(false);

  const handleSubmit = async () => {
    if (uploadFile) {
      const formData = new FormData();
      formData.append("file", uploadFile);
      try {
        const response = await apiClient.post(
          PRODUCTS_UPLOAD,
          formData,
          {},
          { "Content-Type": "multipart/form-data" }
        );

        toast.success(response.data.message);
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  const handleFilterChange = (value) => setFilterValue(value);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchProducts();
  }, 300);

  return (
    <Card>
      <MDBox p={3} display="flex" justifyContent="flex-end" alignItems="center">
        {currentBrandId && (
          <MDBox display="flex" alignItems="center">
            <MDBox mr={2} mb={0}>
              <Dropdown options={filters} onChange={handleFilterChange} />
            </MDBox>
            <MDButton variant="contained" color="success" onClick={handleAddModal}>
              Add Parent
            </MDButton>
          </MDBox>
        )}
      </MDBox>

      <MDBox>
        {currentBrandId ? (
          <PaginatedDataTableWithAccordion
            name="Products"
            table={productData}
            showTotalEntries={true}
            isSorted={true}
            onRowClick={handleRowClick}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            fetchData={fetchProducts}
            meta={meta}
            onSearch={handleSearchChange}
            canSearch={true}
            onSortChange={handleSortChange}
            isExpandable
            hasSubTable
            fetchSubRows={fetchTopCustomersByProduct}
            subColumns={subTable?.subColumns}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
          />
        ) : (
          <PaginatedDataTableWithAccordion
            name="Products"
            table={productData}
            showTotalEntries={true}
            isSorted={true}
            onRowClick={handleRowClick}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            fetchData={fetchProducts}
            meta={meta}
            onSearch={handleSearchChange}
            canSearch={true}
            onSortChange={handleSortChange}
            isExpandable
          />
        )}
      </MDBox>
      {/* {open && (
        <UploadFileModal
          open={open}
          fileName="TM-product-upload-template"
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleSubmit={handleSubmit}
          columns={PRODUCT_FILE_HEADERS}
          heading="Download Product Template From Here"
        />
      )} */}
      <AddProductModal
        open={openAddModal}
        handleClose={handleModalClose}
        handleSubmit={handleAddProduct}
      />
    </Card>
  );
};

export default ProductTable;
