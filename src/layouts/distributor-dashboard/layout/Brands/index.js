import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Grid, Card } from "@mui/material";
import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { BrandDataTable } from "./data";
import useColumnClick from "hooks/useColumnClick";
import apiClient from "api-client";
import { CONNECTIONS_CONNECTED_BRANDS } from "api-client/endpoints";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { Pagination, defaultTimeFrame } from "helper";
import { useAsyncDebounce } from "react-table";
import { useLoader } from "context/loaderContext";
import { useUser } from "context/userContext";
import AddUserModal from "layouts/superAdmin/addUser/addUserModal";
import SendReportModal from "muiComponents/Modals/SendReportModal";
import { UserRole } from "helper";

const DistributorBrands = () => {
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const [searchValue, setSearchValue] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [brandData, setBrandData] = useState({ columns: [], rows: [] });
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState({});

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { showLoader } = useLoader();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();

  const navigate = useNavigate();

  useEffect(() => {
    fetchConnectionDetails();
  }, [sortBy, sortOrder, dateRange, entriesPerPage]);

  const sendReport = async (formData) => {
    try {
      setSendingReport(true);

      await apiClient.post(`reports/send/brand/${selectedBrand.id}`, {
        ...dateRange,
        name: formData.name,
        email: formData.email,
      });

      toast.success(` Report successfully sent to (${formData.email})`);
      closeSendReportModal();
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      setSendingReport(false);
    }
  };

  const handleAddUser = async (values) => {
    try {
      await apiClient.post(`/users/add-user/${selectedBrand.accountId}`, {
        email: values.userEmail,
        userName: values.userName,
        passwordChanged: false,
        isSuperAdmin: false,
        password: "*******",
        role: UserRole.BrandAdmin,
      });
      toast.success("User added successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  const fetchConnectionDetails = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(CONNECTIONS_CONNECTED_BRANDS, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...dateRange,
      });

      setBrandData(BrandDataTable(data, handleAction));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleExport = async (brandId) => {
    try {
      await apiClient.get(`distributors/${distributorId}/export/${brandId}/brand-data-csv`, {
        ...dateRange,
      });
      toast.success("File send to the brand via email");
    } catch (error) {
      toast.error("Error while sending Report to brand");
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const openAddBrandUserModal = (brandDetails) => {
    setSelectedBrand(brandDetails);
    setIsInviteModalOpen(true);
  };

  const closeAddBrandUserModal = () => {
    setIsInviteModalOpen(false);
    setSelectedBrand({});
  };

  const openSendReportModal = (brandDetails) => {
    setSelectedBrand(brandDetails);
    setIsReportModalOpen(true);
  };

  const closeSendReportModal = () => {
    setIsReportModalOpen(false);
    setSelectedBrand({});
  };

  const handleAction = (actionId, connection) => {
    const buyerDetails = {
      id: connection?.id,
      accountId: connection?.accountId,
      email: connection?.email || "",
      name: connection?.userName || "",
    };
    if (!buyerDetails.id || !buyerDetails.accountId) return;
    switch (actionId) {
      case "invite":
        openAddBrandUserModal(buyerDetails);
        break;

      case "report":
        openSendReportModal(buyerDetails);
        break;

      case "data":
        handleExport(connection?.id);
        break;

      default:
        return;
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchConnectionDetails();
  };

  const debounceFetchConnectionDetails = useAsyncDebounce(() => {
    fetchConnectionDetails();
  }, 300);

  const handleRowClick = (row) => {
    navigate(`/brands/${row.id}`);
  };

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  return (
    <MDBox py={3}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={12} lg={12}>
          <Card>
            <MDBox display="flex" justifyContent="space-between" p={3}>
              <MDTypography variant="h5" gutterBottom>
                Brands
              </MDTypography>
            </MDBox>
            <MDBox>
              <PaginatedDataTable
                table={brandData}
                showTotalEntries={true}
                isSorted={true}
                noEndBorder
                entriesPerPage={true}
                onSortChange={handleSortChange}
                onEntriesPerPageChange={setEntriesPerPage}
                fetchData={fetchConnectionDetails}
                onRowClick={handleRowClick}
                meta={meta}
                canSearch
                onSearch={handleSearchChange}
                canDateFilter
                onChangeDateFilter={setDateRange}
                dateRangeValue={dateRange}
                onColumnClick={{
                  columns: Object.keys(columnRedirects),
                  handler: handleColumnClick,
                }}
              />
            </MDBox>
          </Card>
        </Grid>
      </Grid>
      <SendReportModal
        isOpen={isReportModalOpen}
        onClose={closeSendReportModal}
        onSend={sendReport}
        isLoading={sendingReport}
        initialValues={selectedBrand}
      />
      <AddUserModal
        open={isInviteModalOpen}
        onClose={closeAddBrandUserModal}
        handleAddUser={handleAddUser}
      />
    </MDBox>
  );
};

export default DistributorBrands;
