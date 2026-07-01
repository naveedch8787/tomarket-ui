import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import { toast } from "react-toastify";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { tableAvailableProductData } from "./availableProductsTable";

import apiClient from "api-client";
import {
  CONNECTIONS_BRAND_DISTRIBUTOR,
  PRODUCTS_MERGE,
  PRODUCTS_AVAILABLE_PRODUCTS,
} from "api-client/endpoints";
import { Pagination } from "helper";

const filterOptions = [
  { id: 1, name: "QuickBooks" },
  { id: 2, name: "Faire" },
  { id: 3, name: "PublicAPI" },
  { id: 4, name: "Manual" },
];

const AvailableProducts = ({ productId, refetchMergedProducts, registerRefetch }) => {
  const [availableProductsData, setAvailableProductsData] = useState([]);
  const [distributor, setDistributor] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [filterValue, setFilterValue] = useState(1);
  const [selectedDistributor, setSelectedDistributor] = useState();
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [meta, setMeta] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  useEffect(() => {
    fetchDistributors();
  }, []);

  useEffect(() => {
    if (selectedDistributor?.id && filterValue) {
      fetchAvailableProducts();
      registerRefetch(fetchAvailableProducts);
    }
  }, [selectedDistributor, filterValue, entriesPerPage]);

  useEffect(() => {
    if (selectedDistributor?.id) {
      fetchAvailableProducts();
      registerRefetch(fetchAvailableProducts);
    }
  }, [productId]);

  const fetchAvailableProducts = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const selectedFilter = filterOptions.find((option) => option.id === filterValue);
      const endpoint = `${PRODUCTS_AVAILABLE_PRODUCTS}/${selectedDistributor?.id}`;
      const {
        data: { data: productsData, meta: metaData },
      } = await apiClient.get(endpoint, {
        filter: selectedFilter?.name || filterOptions[0].name,
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
      });
      setAvailableProductsData(productsData);
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchDistributors = async () => {
    try {
      const { data } = await apiClient.get(CONNECTIONS_BRAND_DISTRIBUTOR);
      const mappedDistributors = data?.map((connection) => ({
        id: connection?.distributor?.id,
        name: connection?.distributor?.name,
        showPrice: connection?.distributor?.showPrice,
      }));
      setDistributor(mappedDistributors);
      setSelectedDistributor(mappedDistributors[0]);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleFilterChange = ({ id }) => {
    const selected = filterOptions?.find((item) => item?.id === id);
    setFilterValue(selected?.id);
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchAvailableProducts();
  }, 300);

  const handleDistributorChange = ({ id }) =>
    setSelectedDistributor(distributor?.find((dist) => dist?.id === id));

  const handleCheckboxChange = (product) => {
    const isSelected = selectedProducts?.some((item) => item?.name === product?.name);
    if (isSelected) {
      setSelectedProducts((prevSelected) =>
        prevSelected?.filter((item) => item.name !== product.name)
      );
    } else {
      setSelectedProducts((prevSelected) => [...prevSelected, product]);
    }
  };

  const handleMerge = async () => {
    const parentId = Number(productId);
    const childProductIds = selectedProducts?.map((product) => product?.id);

    try {
      await apiClient.post(PRODUCTS_MERGE, { parentId, childIds: childProductIds });
      toast.success("Products merged successfully.");
      setSelectedProducts([]);
      fetchAvailableProducts();
      refetchMergedProducts();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const tableData = tableAvailableProductData(
    availableProductsData,
    selectedProducts,
    handleCheckboxChange
  );

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Available Products
          </MDTypography>
        </MDBox>
        <MDBox display="flex" alignItems="center">
          <MDBox mr={2}>
            <Dropdown
              options={distributor}
              onChange={handleDistributorChange}
              placeholder="Select Distributor"
              fullWidth
            />
          </MDBox>
          {filterOptions && filterOptions?.length > 0 && (
            <MDBox>
              <Dropdown
                options={filterOptions}
                onChange={handleFilterChange}
                placeholder="Select ERP"
                fullWidth
              />
            </MDBox>
          )}
          <MDBox ml={2} mt={1} mb={1}>
            <MDButton
              onClick={handleMerge}
              type="submit"
              variant="gradient"
              color="success"
              fullWidth
              disabled={!selectedProducts?.length}
            >
              Merge
            </MDButton>
          </MDBox>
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
          canSearch={true}
          noEndBorder
          fetchData={fetchAvailableProducts}
          onSearch={handleSearchChange}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default AvailableProducts;
