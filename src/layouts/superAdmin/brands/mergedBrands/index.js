import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import { Card } from "@mui/material";
import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { tableMergedBrandsData } from "./mergedBrandsTable";

import apiClient from "api-client";
import { BRANDS, BRAND_DETACH } from "api-client/endpoints";
import { Pagination } from "helper";
import { useLoader } from "context/loaderContext";

const MergedBrands = ({ brandId, refetchAvailableBrands, registerRefetch }) => {
  const [mergedBrandsData, setMergedBrandsData] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [meta, setMeta] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const { showLoader } = useLoader();

  useEffect(() => {
    fetchMergedBrands();
    registerRefetch(fetchMergedBrands);
  }, [entriesPerPage]);

  const fetchMergedBrands = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const endpoint = `${BRANDS}/${brandId}/merged-brands`;
      const {
        data: { data: brandsData, meta: metaData },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
      });
      setMergedBrandsData(brandsData);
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
    fetchMergedBrands();
  }, 300);

  const handleCheckboxChange = (brand) => {
    const isSelected = selectedBrands?.some((item) => item?.name === brand?.name);
    if (isSelected) {
      setSelectedBrands((prevSelected) =>
        prevSelected?.filter((item) => item?.name !== brand?.name)
      );
    } else {
      setSelectedBrands((prevSelected) => [...prevSelected, brand]);
    }
  };

  const handleDetach = async () => {
    const parentId = Number(brandId);
    const childBrandIds = selectedBrands?.map((brand) => brand?.id);

    try {
      await apiClient.post(BRAND_DETACH, { parentId, childIds: childBrandIds });
      toast.success("Brands detached successfully.");
      setSelectedBrands([]);
      fetchMergedBrands();
      refetchAvailableBrands();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const tableData = tableMergedBrandsData(mergedBrandsData, selectedBrands, handleCheckboxChange);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Merged Brands
          </MDTypography>
        </MDBox>
        <MDBox display="flex" alignItems="center">
          <MDBox ml={2} mt={1} mb={1}>
            <MDButton
              onClick={handleDetach}
              type="submit"
              variant="gradient"
              color="success"
              fullWidth
              disabled={!selectedBrands?.length}
            >
              Detach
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
          fetchData={fetchMergedBrands}
          onSearch={handleSearchChange}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default MergedBrands;
