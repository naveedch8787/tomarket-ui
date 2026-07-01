import { useState, useEffect, useRef, useContext } from "react";

import { useAsyncDebounce } from "react-table";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { tableAccountData } from "./data";
import AddAccount from "../components/modals/AddAccount";
import AddBrandFromAccountName from "../components/modals/addBrandFromAccountName";
import UploadFileModal from "layouts/buyers/components/Modals/UploadFileModal";
import { handleSorting, Pagination } from "helper";
import apiClient from "api-client";
import { ADMIN_BRAND, ADMIN_SEND_EMAIL_INVITES, ADMIN_BRAND_DATA } from "api-client/endpoints";
import { useLoader } from "context/loaderContext";
import useColumnClick from "hooks/useColumnClick";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { Switch } from "@mui/material";

const BRAND_INVITES_FILE_HEADERS = [
  {
    id: "brandName",
    displayName: "Brand Name",
  },
  {
    id: "userName",
    displayName: "User Name",
  },
  {
    id: "email",
    displayName: "Email",
  },
];

const SuperAdminBrands = () => {
  const [brandData, setBrandData] = useState({ columns: [], rows: [] });
  const [subTable, setSubTable] = useState({ subColumns: [], subRows: [] });
  const [metricView, setMetricView] = useState("sales"); // "sales" | "quantity"
  const [meta, setMeta] = useState([]);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState();
  const [hideXlsx, setHideXlsx] = useState(true);
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const metricViewRef = useRef(metricView);

  const { showLoader } = useLoader();
  const { handleColumnClick, columnRedirects } = useColumnClick();

  useEffect(() => {
    fetchBrands();
  }, [sortBy, sortOrder, entriesPerPage]);

  useEffect(() => {
    if (meta?.totalItems > 0) {
      setHideXlsx(false);
    }
  }, [meta]);

  useEffect(() => {
    metricViewRef.current = metricView;
  }, [metricView]);

  const fetchBrands = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(ADMIN_BRAND, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
      });
      setBrandData(tableAccountData(data, metricView));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleOpen = () => setOpen(true);

  const handleExport = () => {
    window.location.href = `${
      process.env.REACT_APP_BASE_URL
    }${ADMIN_BRAND_DATA}?token=${localStorage.getItem("accessToken")}`;
  };

  const handleRowClick = (row) =>
    navigate(`/brands/${row?.id}`, {
      state: { accountId: row?.accountId },
    });

  const handleModalClose = () => {
    setOpen(false);
    setFile(null);
  };

  const handleClose = (fileData) => setFile(fileData);

  const handleSubmit = async (distributorName = "") => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("distributorName", distributorName);
      const response = await apiClient.post(
        ADMIN_SEND_EMAIL_INVITES,
        formData,
        {},
        { "Content-Type": "multipart/form-data" }
      );

      toast.success(response?.data?.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setOpen(false);
      setFile(null);
    }
  };

  const fetchTopProductsByBrand = async (rowData, metric) => {
    const brandId = rowData?.id;
    if (!brandId) return [];
    try {
      showLoader(true);
      const { data } = await apiClient.get(`brands/${brandId}/top-products`, {
        filter: metric,
      });

      const { subColumns, subRows } = tableAccountData([], metric, brandId);
      const formattedSubRows = subRows({ topProducts: data });

      setSubTable({ subColumns, subRows: formattedSubRows });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch top products for brand ${brandId}:`, error);
      return [];
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBrands();
  };

  const debounceFetchBrands = useAsyncDebounce(() => {
    fetchBrands();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <>
      <Card>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <div />
          <MDBox
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <MDBox display="flex" alignItems="center" mr={3}>
              <MDTypography variant="button" mr={1}>
                {metricView === "sales" ? "Sales" : "Quantity"}
              </MDTypography>

              <Switch
                checked={metricView === "quantity"}
                onChange={(e) => {
                  const newMetric = e.target.checked ? "quantity" : "sales";
                  setMetricView(newMetric);
                }}
                color="primary"
              />
            </MDBox>
            <MDBox mr={2}>
              <MDButton
                variant="contained"
                color="success"
                onClick={handleExport}
                disabled={hideXlsx}
              >
                Export Data
              </MDButton>
            </MDBox>
            <MDBox mr={2}>
              <MDButton variant="contained" color="success" onClick={handleOpen}>
                Send Invites
              </MDButton>
            </MDBox>
            {process.env.REACT_APP_ENV === "PROD" && (
              <MDBox>
                <AddAccount accountType="brand" onAdded={fetchBrands} />
              </MDBox>
            )}
            {process.env.REACT_APP_ENV !== "PROD" && (
              <MDBox mr={2}>
                <AddBrandFromAccountName accountType="brand" onAdded={fetchBrands} />
              </MDBox>
            )}
          </MDBox>
        </MDBox>
        <MDBox>
          <PaginatedDataTableWithAccordion
            name="Brands"
            table={brandData}
            showTotalEntries={true}
            isSorted={true}
            isExpandable
            onSortChange={handleSortChange}
            noEndBorder
            metricView={metricView}
            canSearch={true}
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            onRowClick={handleRowClick}
            fetchData={fetchBrands}
            meta={meta}
            onSearch={handleSearchChange}
            subColumns={subTable?.subColumns}
            fetchSubRows={fetchTopProductsByBrand}
            hasSubTable
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
          />
        </MDBox>
      </Card>
      {open && (
        <UploadFileModal
          open={open}
          fileName="TM-brand-invites-template"
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleSubmit={handleSubmit}
          columns={BRAND_INVITES_FILE_HEADERS}
          heading="Download Brand Invites Template From Here"
          showInput={true}
        />
      )}
    </>
  );
};

export default SuperAdminBrands;
