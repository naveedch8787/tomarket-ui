import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@mui/material/Card";
import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import UploadFileModal from "layouts/buyers/components/Modals/UploadFileModal";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { useUser } from "context/userContext";
import { handleSorting, AccountType, Pagination } from "helper";

import { productSalesData } from "./data";
import apiClient from "api-client";
import { SALES_PRODUCTS, SALES_UPLOAD } from "api-client/endpoints";
import { useLoader } from "context/loaderContext";
import PaginatedDataCards from "muiComponents/Cards/PaginatedDataCards";
import { Switch } from "@mui/material";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const Sales = () => {
  const [open, setOpen] = useState(false);
  const [meta, setMeta] = useState();
  const [uploadFile, setUploadFile] = useState(null);
  const [productSales, setProductSales] = useState({ columns: [], rows: [] });
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [toggleDataView, setToggleDataView] = useState("table");

  const navigate = useNavigate();
  const { showLoader } = useLoader();
  const {
    user: {
      user: {
        account: { accountType },
      },
    },
  } = useUser();

  useEffect(() => {
    fetchSalesData();
  }, [sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchSalesData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(SALES_PRODUCTS, {
        page,
        limit,
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...dateRange,
      });
      setProductSales(productSalesData(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error);
    } finally {
      showLoader(false);
    }
  };

  const handleOpen = () => setOpen(true);

  const handleModalClose = () => setOpen(false);

  const handleClose = (file) => setUploadFile(file);

  const handleSubmit = async () => {
    if (uploadFile) {
      const formData = new FormData();
      formData.append("file", uploadFile);
      try {
        const response = await apiClient.post(
          SALES_UPLOAD,
          formData,
          {},
          { "Content-Type": "multipart/form-data" }
        );
        toast.success(response.data.message);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setOpen(false);
      }
    }
  };

  const handleRowClick = (data) => navigate(`/historical-orders/${data.id}`);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const commonProps = {
    name: "historical orders",
    table: productSales,
    showTotalEntries: true,
    isSorted: true,
    onSortChange: handleSortChange,
    noEndBorder: true,
    entriesPerPage: true,
    onEntriesPerPageChange: (value) => setEntriesPerPage(value),
    onRowClick: handleRowClick,
    fetchData: fetchSalesData,
    meta,
    canDateFilter: true,
    onChangeDateFilter: setDateRange,
    dateRangeValue: dateRange,
  };

  const DataViewComponent = toggleDataView === "table" ? PaginatedDataTable : PaginatedDataCards;

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h6" gutterBottom>
            {accountType === AccountType.BRAND ? "Historical Orders" : "Orders"}
          </MDTypography>
        </MDBox>
        {accountType === AccountType.DISTRIBUTOR && (
          <MDBox>
            <MDButton variant="contained" color="success" onClick={handleOpen}>
              Upload File
            </MDButton>
          </MDBox>
        )}
      </MDBox>
      <MDBox>
        <MDBox display="flex" justifyContent="flex-end" alignItems="center" gap={2} px={3} pb={2}>
          <MDTypography variant="body2">
            {toggleDataView === "table" ? "Table View" : "Cards View"}
          </MDTypography>
          <Switch
            checked={toggleDataView === "table"}
            onChange={(e) => {
              const view = e.target.checked ? "table" : "cards";
              setToggleDataView(view);
            }}
            color="primary"
          />
        </MDBox>
        <DataViewComponent {...commonProps} />
      </MDBox>
      {open && (
        <UploadFileModal
          open={open}
          fileName="TM-sales-upload-template"
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleSubmit={handleSubmit}
          heading="Download Sales Template From Here"
        />
      )}
    </Card>
  );
};

export default Sales;
