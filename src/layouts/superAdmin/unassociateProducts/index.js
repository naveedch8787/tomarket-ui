import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";

import { Card, Grid } from "@mui/material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import apiClient from "api-client";
import { tableUnassociatedProductData } from "./unassociateProductTable";
import { BRANDS, DISTRIBUTORS_LIST } from "api-client/endpoints";
import {
  handleSorting,
  UnassociatedProductsSourceOptions as SourceOptions,
  UnassociatedProductsSource as Source,
  Pagination,
} from "helper";

const UnassociatedProducts = () => {
  const [unassociatedProductData, setUnassociatedProductData] = useState([]);
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [distributor, setDistributor] = useState([]);
  const [brands, setBrands] = useState([]);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [formData, setFormData] = useState({ distributor: {}, brand: {}, products: [] });
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [isSelectAllChecked, setIsSelectAllChecked] = useState(false);
  const [source, setSource] = useState(Source.Quickbooks);

  const columnNameMapping = {
    productName: "name",
  };

  useEffect(() => {
    if (formData?.distributor?.id) {
      fetchUnassociatedProducts();
    }
  }, [formData?.distributor, entriesPerPage, sortBy, sortOrder, source]);

  useEffect(() => {
    setIsSelectAllChecked(false);
  }, [meta]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const brandsResponse = await apiClient.get(BRANDS);
        setBrands(brandsResponse?.data);

        const distributorsResponse = await apiClient.get(DISTRIBUTORS_LIST);
        setDistributor(distributorsResponse?.data);

        changeFormData("distributor", distributorsResponse?.data[0]);
      } catch (error) {
        console.error("Failed to load brands or distributors", error);
      }
    };

    fetchData();
  }, []);

  const changeFormData = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const fetchUnassociatedProducts = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      const endpoint =
        source === Source.Quickbooks
          ? `quickbooks/${formData?.distributor?.id}/unassociated-products`
          : `public/external-orders/${formData?.distributor?.id}/unassociated-products`;

      const {
        data: { data: productsData, meta: metaData },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
        sortBy,
        sortOrder,
      });
      setUnassociatedProductData(productsData);
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleEntriesPerPageChange = (value) => {
    setEntriesPerPage(value);
  };

  const handleProductsSubmit = async () => {
    try {
      if (!(formData?.products?.length && formData?.brand?.id)) {
        return;
      }
      const productsWithBrand = formData?.products.map((product) => ({
        ...product,
        brandId: formData?.brand?.id,
      }));
      await apiClient.post(
        `/products/${formData?.distributor?.id}/associate-products`,
        productsWithBrand
      );
      toast.success("Products Associated with Brands Successfully");
      changeFormData("products", []);
      setIsSelectAllChecked(false);
      fetchUnassociatedProducts();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchUnassociatedProducts();
  }, 300);

  const handleDistributorChange = (value) => {
    const selected = distributor?.find((dist) => dist?.id === value.id) || {};
    changeFormData("distributor", selected);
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

  const handleBrandChange = (value) => {
    const selected = brands?.find((brand) => brand?.id === value.id) || {};
    changeFormData("brand", selected);
  };

  const handleCheckboxChange = (product) => {
    changeFormData(
      "products",
      formData?.products?.find((item) => item?.name === product?.name)
        ? formData?.products?.filter((item) => item?.name !== product?.name)
        : [...formData?.products, product]
    );
  };

  const handleSelectAll = () => {
    if (formData?.products?.length === unassociatedProductData?.length) {
      changeFormData("products", []);
      setIsSelectAllChecked(false);
    } else {
      changeFormData("products", [...unassociatedProductData]);
      setIsSelectAllChecked(true);
    }
  };

  const tableData = tableUnassociatedProductData(
    unassociatedProductData || [],
    formData?.products,
    handleCheckboxChange
  );

  return (
    <Card>
      <MDBox
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        p={3}
      >
        <MDTypography variant="h6" gutterBottom>
          Unassociated Products
        </MDTypography>
        <Grid
          item
          xs={12}
          sm={4}
          display="flex"
          flexDirection={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems="center"
        >
          {source && (
            <MDBox mr={2}>
              <Dropdown
                options={SourceOptions}
                onChange={(selectedOption) => setSource(selectedOption.name)}
                placeholder="Select Source"
                selected={source.id}
                fullWidth
              />
            </MDBox>
          )}
          {distributor && distributor?.length > 0 && (
            <MDBox mr={2}>
              <Dropdown
                options={distributor}
                onChange={handleDistributorChange}
                placeholder="Select Distributor"
                fullWidth
              />
            </MDBox>
          )}
          {brands && brands?.length > 0 && (
            <Dropdown
              options={brands}
              onChange={handleBrandChange}
              placeholder="Select Brand"
              defaultPlaceholder={true}
              fullWidth
            />
          )}

          <MDBox ml={2} mt={1} mb={1}>
            <MDButton
              onClick={handleProductsSubmit}
              type="submit"
              variant="gradient"
              color="success"
              fullWidth
              disabled={!(formData?.products?.length && formData?.brand?.id)}
            >
              Save
            </MDButton>
          </MDBox>
        </Grid>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="products"
          table={tableData}
          showTotalEntries={true}
          isSorted={true}
          onSortChange={handleSortChange}
          canSearch={true}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={handleEntriesPerPageChange}
          fetchData={fetchUnassociatedProducts}
          meta={meta}
          onSearch={handleSearchChange}
          selectAll={true}
          handleSelectAll={handleSelectAll}
          isSelectAllChecked={isSelectAllChecked}
        />
      </MDBox>
    </Card>
  );
};

export default UnassociatedProducts;
