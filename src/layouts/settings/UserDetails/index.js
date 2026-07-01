import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import UserCard from "layouts/superAdmin/components/userCard";
import MDTypography from "components/MDTypography";
import AddUserModal from "layouts/superAdmin/addUser/addUserModal";
import { useUser } from "context/userContext";
import { usersDetailTable } from "layouts/superAdmin/components/usersDetailTable";
import ConfirmationDialog from "layouts/contentOrganization/components/Modals";
import apiClient from "api-client";
import EditUserModal from "../components/EditUserModal";
import { USER_LOCATION } from "api-client/endpoints";
import { UserRole, handleSorting, Pagination } from "helper";
import MDButton from "components/MDButton";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const UserDetails = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState();
  const [userData, setUserData] = useState({ columns: [], rows: [] });
  const [userLocation, setUserLocation] = useState();
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();

  const { defaultEntries } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);

  const [meta, setMeta] = useState();

  const { getAccountId } = useUser();
  const accountId = getAccountId();

  useEffect(() => {
    fetchUsers();
  }, [sortBy, sortOrder, entriesPerPage, accountId]);

  const fetchUsers = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta },
      } = await apiClient.get(`users/${accountId}/users`, {
        page,
        limit,
        sortBy,
        sortOrder,
      });
      setMeta(meta);
      setUserData(usersDetailTable(data || [], {}, false, handleUserDeleteOrEdit));
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  const fetchSelectedUserLocation = async (userId) => {
    try {
      const response = await apiClient.get(USER_LOCATION, { id: userId });
      setUserLocation(response?.data);
    } catch (error) {
      console.error(error?.response?.data?.message);
    }
  };

  const handleAddUser = async (values) => {
    try {
      await apiClient.post(`/users/add-user/${getAccountId()}`, {
        email: values.userEmail,
        userName: values.userName,
        passwordChanged: false,
        isSuperAdmin: false,
        password: "*******",
        role: values.role,
      });
      fetchUsers();
      toast.success("User added successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  const handleUserDeleteOrEdit = async (key, userId) => {
    try {
      const res = await apiClient.get(`users/${userId}`);
      setSelectedUser(res.data);

      await fetchSelectedUserLocation(userId);

      if (key === "Delete") {
        setDialogOpen(true);
      } else if (key === "Edit") {
        setEditModalOpen(true);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  };

  const handleConfirmDelete = async (id) => {
    try {
      await apiClient.delete(`users/${id}`);
      toast.success("User deleted successfully");
      fetchUsers();
    } catch (error) {
      toast.error(error?.response?.data?.message);
    } finally {
      setDialogOpen(false);
    }
  };

  const handleCancelDelete = () => setDialogOpen(false);

  const handleEditClose = () => setEditModalOpen(false);

  const handleUpdateUser = async (values) => {
    if (selectedUser?.id) {
      try {
        const location = values?.mailingAddress;
        await apiClient.patch(`users/${selectedUser?.id}`, {
          contact: values?.contact,
          location,
          userName: values?.userName,
        });
        toast.success("User updated successfully!");
        fetchUsers();
      } catch (error) {
        toast.error(error?.response?.data?.message);
      } finally {
        setEditModalOpen(false);
      }
    }
  };

  const openAddUserModal = () => {
    setIsAddUserModalOpen(true);
  };

  const closeAddUserModal = () => {
    setIsAddUserModalOpen(false);
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <>
      <MDBox pt={1} display="flex" justifyContent="space-between">
        <MDTypography variant="h4" gutterBottom>
          User Management
        </MDTypography>
        <MDButton variant="contained" color="success" onClick={openAddUserModal}>
          Add New User
        </MDButton>
      </MDBox>
      <MDBox marginTop={3}>
        <UserCard
          userData={userData}
          meta={meta}
          fetchData={fetchUsers}
          onSortChange={handleSortChange}
          entriesPerPage={entriesPerPage}
          handleEntriesPerPageChange={setEntriesPerPage}
        />
      </MDBox>
      {dialogOpen && (
        <ConfirmationDialog
          text="Are you sure you want to delete this user?"
          isOpen={dialogOpen}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          id={selectedUser?.id}
        />
      )}
      {editModalOpen && (
        <EditUserModal
          open={editModalOpen}
          user={selectedUser}
          location={userLocation}
          onClose={handleEditClose}
          onCancel={handleEditClose}
          onUpdate={handleUpdateUser}
        />
      )}
      <AddUserModal
        open={isAddUserModalOpen}
        onClose={closeAddUserModal}
        handleAddUser={handleAddUser}
        userType={UserRole.BrandAdmin}
      />
    </>
  );
};
export default React.memo(UserDetails);
