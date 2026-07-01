import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Card, CardContent } from "@mui/material";
import { useAsyncDebounce } from "react-table";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { useUser } from "context/userContext";
import { usersDetailTable } from "layouts/superAdmin/components/usersDetailTable";
import UserCard from "layouts/superAdmin/components/userCard";
import AddUserModal from "../../addUser/addUserModal";
import ConfirmationDialog from "layouts/contentOrganization/components/Modals";
import StateModal from "../stateModal";
import { handleImpersonating, UserRole, Pagination, handleSorting } from "helper";
import apiClient from "api-client";
import { DISTRIBUTORS } from "api-client/endpoints";
import { ResetPasswordByAdmin } from "../../brands/brandDetails/ResetPasswordByAdmin";
import { useLoader } from "context/loaderContext";

const DistributorDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const { accountId } = location.state || {};
  const navigate = useNavigate();
  const { impersonate, setBreadcrumbEntity, clearBreadcrumbEntity, isSuperAdmin } = useUser();
  const { showLoader } = useLoader();
  const [distributorName, setDistributorName] = useState(null);
  const [distributorData, setDistributorData] = useState({ columns: [], rows: [] });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [openStateModal, setOpenStateModal] = useState(false);
  const [selectedState, setSelectedState] = useState();
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [resetPasswordModalOpen, setResetPasswordModalOpen] = useState(false);
  const [selectedUserEmail, setSelectedUserEmail] = useState(false);
  const [meta, setMeta] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [sortBy, setSortBy] = useState("userName");
  const [sortOrder, setSortOrder] = useState("ASC");
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    fetchDistributorDetails();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, accountId, clearBreadcrumbEntity, entriesPerPage, sortBy, sortOrder]);

  const fetchDistributorDetails = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`users/${accountId}/users`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        isSuperAdmin: isSuperAdmin(),
      });
      setDistributorName(data?.distributorInfo);
      setDistributorData(
        usersDetailTable(data?.data, handleImpersonate, true, {}, handleResetPasswordByAdmin)
      );
      if (data?.distributorInfo?.id && data?.distributorInfo?.name) {
        setBreadcrumbEntity(data.distributorInfo.id, data.distributorInfo.name);
      }
      setMeta(data?.meta);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleStateModal = () => setOpenStateModal(true);

  const handleStateModalClose = () => setOpenStateModal(false);

  const handleExternalOrdersExport = () => {
    window.location.href = `${
      process.env.REACT_APP_BASE_URL
    }${DISTRIBUTORS}/${accountId}/export/external-orders-csv?token=${localStorage.getItem(
      "accessToken"
    )}`;
  };

  const handleInvoiceExport = () => {
    window.location.href = `${
      process.env.REACT_APP_BASE_URL
    }${DISTRIBUTORS}/${accountId}/export/invoice-details-zip?token=${localStorage.getItem(
      "accessToken"
    )}`;
  };

  const handleImpersonate = async (id) => {
    try {
      const response = await handleImpersonating(id);
      impersonate(response?.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleResetPasswordByAdmin = (email) => {
    setResetPasswordModalOpen(true);
    setSelectedUserEmail(email);
  };

  const handleUpdatePassword = async (newPassword) => {
    try {
      await apiClient.post("auth/admin/reset-user-password", {
        email: selectedUserEmail,
        password: newPassword,
      });
      toast.success("Password reset successfully");
      setResetPasswordModalOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleAccountDelete = () => setDialogOpen(true);

  const handleConfirmDelete = async () => {
    try {
      setDialogOpen(false);
      await apiClient.delete(`/distributors/${accountId}`);
      toast.success("Distributor deleted successfully");
      navigate("/distributors");
    } catch (error) {
      console.error("Error deleting Distributor:", error);
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleAddUser = async (values) => {
    try {
      await apiClient.post(`/users/add-user/${accountId}`, {
        email: values.userEmail,
        userName: values.userName,
        passwordChanged: false,
        isSuperAdmin: false,
        password: "*******",
        role: values.role,
      });
      toast.success("User added successfully");
      fetchDistributorDetails();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleCancelDelete = () => setDialogOpen(false);

  const handleSortChange = (columnId, sortDirection) => {
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchDistributorDetails();
  };

  const debounceFetchDistributorDetails = useAsyncDebounce(() => {
    fetchDistributorDetails();
  }, 300);

  const openAddUserModal = () => {
    setIsAddUserModalOpen(true);
  };

  const closeAddUserModal = () => {
    setIsAddUserModalOpen(false);
  };

  return (
    <>
      <Card>
        <MDBox p={3} display="flex" justifyContent="space-between">
          {distributorName?.name && (
            <MDTypography variant="h5" gutterBottom>
              {distributorName?.name}
            </MDTypography>
          )}
          <MDBox
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <MDBox mr={2}>
              <MDButton variant="contained" color="success" onClick={handleExternalOrdersExport}>
                Export Orders
              </MDButton>
            </MDBox>
            <MDBox mr={2}>
              <MDButton variant="contained" color="success" onClick={handleStateModal}>
                Add State
              </MDButton>
            </MDBox>
            <MDBox mr={2}>
              <MDButton variant="contained" color="success" onClick={handleInvoiceExport}>
                Export Data
              </MDButton>
            </MDBox>
            <MDButton variant="contained" color="success" onClick={openAddUserModal}>
              Add New User
            </MDButton>
          </MDBox>
        </MDBox>
      </Card>
      <MDBox marginTop={3}>
        <Card>
          <UserCard
            userData={distributorData}
            meta={meta}
            fetchData={fetchDistributorDetails}
            entriesPerPage={entriesPerPage}
            handleEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            canSearch
            handleSearchChange={handleSearchChange}
            onSortChange={handleSortChange}
            isSorted={true}
          />
        </Card>
      </MDBox>
      <MDBox mt={4}>
        <Card sx={{ mt: 4, border: "2px solid red", borderRadius: "12px" }}>
          <CardContent>
            <MDBox mt={0.5} display="flex" justifyContent="space-between" alignItems="center">
              <MDTypography variant="h5">Delete Account</MDTypography>
              <MDButton variant="contained" color="error" onClick={handleAccountDelete}>
                Delete Account
              </MDButton>
            </MDBox>
          </CardContent>
        </Card>
        <ConfirmationDialog
          text="Are you sure you want to delete this distributor?"
          isOpen={dialogOpen}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />
        <StateModal
          open={openStateModal}
          handleClose={handleStateModalClose}
          onCancel={handleStateModalClose}
          accountId={accountId}
          selectedState={selectedState}
        />
      </MDBox>

      {resetPasswordModalOpen && (
        <ResetPasswordByAdmin
          open={resetPasswordModalOpen}
          onClose={() => setResetPasswordModalOpen(false)}
          onCancel={() => setResetPasswordModalOpen(false)}
          onUpdatePassword={handleUpdatePassword}
        />
      )}
      <AddUserModal
        handleAddUser={handleAddUser}
        userType={UserRole.DistributorAdmin}
        open={isAddUserModalOpen}
        onClose={closeAddUserModal}
      />
    </>
  );
};

export default DistributorDetails;
