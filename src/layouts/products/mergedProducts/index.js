import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import { toast } from "react-toastify";
import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import apiClient from "api-client";
import { PRODUCTS_DETACH } from "api-client/endpoints";
import { tableMergedProductData } from "./mergedProductsTable";
import { Pagination } from "helper";

const MergedProducts = ({ productId, refetchAvailableProducts, registerRefetch }) => {
  const [mergedProductsData, setMergedProductsData] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [meta, setMeta] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  useEffect(() => {
    fetchMergedProducts();
    registerRefetch(fetchMergedProducts);
  }, [productId, entriesPerPage]);

  const fetchMergedProducts = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const endpoint = `products/${productId}/merged`;
      const {
        data: { data: productsData, meta: metaData },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
      });
      setMergedProductsData(productsData);
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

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

  const handleDetach = async () => {
    const childProductIds = selectedProducts?.map((product) => product?.id);

    const detachData = {
      childIds: childProductIds,
    };

    try {
      await apiClient.post(PRODUCTS_DETACH, detachData);
      toast.success("Products detached successfully.");

      setSelectedProducts([]);
      fetchMergedProducts();
      refetchAvailableProducts();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchMergedProducts();
  }, 300);

  const tableData = tableMergedProductData(
    mergedProductsData,
    selectedProducts,
    handleCheckboxChange
  );

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Merged Products
          </MDTypography>
        </MDBox>
        <MDBox display="flex" alignItems="center">
          <MDBox mr={2}>
            <MDButton
              onClick={handleDetach}
              type="submit"
              variant="gradient"
              color="success"
              fullWidth
              disabled={!selectedProducts?.length}
            >
              detach
            </MDButton>
          </MDBox>
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="products"
          table={tableData}
          showTotalEntries={true}
          isSorted={true}
          canSearch={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchMergedProducts}
          onSearch={handleSearchChange}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default MergedProducts;
