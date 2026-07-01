import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import { toast } from "react-toastify";
import { Card } from "@mui/material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { tableAvailableBrandsData } from "./availableBrandsTable";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import apiClient from "api-client";
import { BRANDS, BRAND_MERGE } from "api-client/endpoints";
import { Pagination } from "helper";
import { useLoader } from "context/loaderContext";

const AvailableBrands = ({ brandId, refetchMergedBrands, registerRefetch }) => {
  const [availableBrandsData, setAvailableBrandsData] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [meta, setMeta] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const { showLoader } = useLoader();

  useEffect(() => {
    fetchAvailableBrands();
    registerRefetch(fetchAvailableBrands);
  }, [entriesPerPage]);

  const fetchAvailableBrands = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data: brandsData, meta: metaData },
      } = await apiClient.get(`${BRANDS}/${brandId}/available-brands`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
      });
      setAvailableBrandsData(brandsData);
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchProducts();
  };

  const debounceFetchProducts = useAsyncDebounce(() => {
    fetchAvailableBrands();
  }, 300);

  const handleCheckboxChange = (brand) => {
    const isSelected = selectedBrands?.some((item) => item?.name === brand?.name);
    if (isSelected) {
      setSelectedBrands((prevSelected) => prevSelected?.filter((item) => item.name !== brand.name));
    } else {
      setSelectedBrands((prevSelected) => [...prevSelected, brand]);
    }
  };

  const handleMerge = async () => {
    const parentId = Number(brandId);
    const childBrandIds = selectedBrands?.map((brand) => brand?.id);

    try {
      await apiClient.post(BRAND_MERGE, { parentId, childIds: childBrandIds });
      toast.success("Brands merged successfully.");
      setSelectedBrands([]);
      fetchAvailableBrands();
      refetchMergedBrands();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const tableData = tableAvailableBrandsData(
    availableBrandsData,
    selectedBrands,
    handleCheckboxChange
  );

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Available Brands
          </MDTypography>
        </MDBox>
        <MDBox display="flex" alignItems="center">
          <MDBox ml={2} mt={1} mb={1}>
            <MDButton
              onClick={handleMerge}
              type="submit"
              variant="gradient"
              color="success"
              fullWidth
              disabled={!selectedBrands.length}
            >
              Merge
            </MDButton>
          </MDBox>
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="brands"
          table={tableData}
          showTotalEntries={true}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          isSorted={true}
          canSearch={true}
          noEndBorder
          fetchData={fetchAvailableBrands}
          onSearch={handleSearchChange}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default AvailableBrands;
