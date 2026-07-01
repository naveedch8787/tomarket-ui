import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { Card } from "@mui/material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { useUser } from "context/userContext";
import { usersDetailTable } from "layouts/superAdmin/components/usersDetailTable";
import UserCard from "layouts/superAdmin/components/userCard";
import AddUserModal from "../../addUser/addUserModal";
import ConfirmationDialog from "layouts/contentOrganization/components/Modals";
import { handleImpersonating } from "helper";
import apiClient from "api-client";
import { IMPORTERS_DETAILS, IMPORTERS, USER_ADD_USER } from "api-client/endpoints";
import { UserRole } from "helper";

const ImporterDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { impersonate, setBreadcrumbEntity, clearBreadcrumbEntity } = useUser();

  const { accountId } = location.state || {};
  const [importer, setImporter] = useState(null);
  const [importerData, setImporterData] = useState({ columns: [], rows: [] });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  useEffect(() => {
    fetchImporterDetails();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, clearBreadcrumbEntity]);

  const fetchImporterDetails = async () => {
    try {
      const { data } = await apiClient.get(IMPORTERS_DETAILS + `/${accountId}`);
      setImporter(data);
      setImporterData(usersDetailTable(data?.account?.users, handleImpersonate));

      if (id && data?.name) {
        setBreadcrumbEntity(id, data.name);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleImpersonate = async (userId) => {
    try {
      const response = await handleImpersonating(userId);
      impersonate(response?.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleAccountDelete = () => setDialogOpen(true);

  const handleConfirmDelete = async () => {
    try {
      setDialogOpen(false);
      await apiClient.delete(IMPORTERS + `/${accountId}`);
      toast.success("Importer deleted successfully");
      navigate("/importers");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleAddUser = async (values) => {
    try {
      await apiClient.post(USER_ADD_USER + `/${accountId}`, {
        email: values.userEmail,
        userName: values.userName,
        passwordChanged: false,
        isSuperAdmin: false,
        password: "*******",
        role: values.role,
      });
      toast.success("User added successfully");
      fetchImporterDetails();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleCancelDelete = () => setDialogOpen(false);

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
          {importer?.name && (
            <MDTypography variant="h5" gutterBottom>
              {importer.name}
            </MDTypography>
          )}
          <MDButton variant="contained" color="success" onClick={openAddUserModal}>
            Add New User
          </MDButton>
        </MDBox>
      </Card>

      <MDBox marginTop={3}>
        <Card>
          <UserCard userData={importerData} />
        </Card>
      </MDBox>

      <MDBox marginTop={4}>
        <Card>
          <MDBox p={3} display="flex" justifyContent="flex-end">
            <MDButton variant="contained" color="error" onClick={handleAccountDelete}>
              Delete Importer
            </MDButton>
          </MDBox>
        </Card>
        <ConfirmationDialog
          text="Are you sure you want to delete this importer?"
          isOpen={dialogOpen}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />
      </MDBox>
      <AddUserModal
        handleAddUser={handleAddUser}
        userType={UserRole.ImporterAdmin}
        open={isAddUserModalOpen}
        onClose={closeAddUserModal}
      />
    </>
  );
};

export default ImporterDetails;
