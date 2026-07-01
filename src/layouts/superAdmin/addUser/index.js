import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { Card, CardContent } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import UserCard from "layouts/superAdmin/components/userCard";
import ConfirmationDialog from "layouts/contentOrganization/components/Modals";
import AddUserModal from "layouts/superAdmin/addUser/addUserModal";
import apiClient from "api-client";
import { useUser } from "context/userContext";
import { usersDetailTable } from "layouts/superAdmin/components/usersDetailTable";
import EditUserModal from "layouts/settings/components/EditUserModal";
import { USER_LOCATION, USERS, USER_ADD_USER, ADMIN_USERS, ADMIN } from "api-client/endpoints";
import { Pagination, handleSorting } from "helper";
import { useAsyncDebounce } from "react-table";
import MDButton from "components/MDButton";

const UserDetails = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState();
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [userData, setUserData] = useState({ columns: [], rows: [] });
  const [userLocation, setUserLocation] = useState();
  const [meta, setMeta] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [searchValue, setsearchValue] = useState("");

  const { getAccountId, logout, getUserEmail } = useUser();

  useEffect(() => {
    fetchAdminUsers();
  }, [sortBy, sortOrder, entriesPerPage]);

  const fetchAdminUsers = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const { data } = await apiClient.get(ADMIN_USERS, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
      });

      setUserData(usersDetailTable(data?.data, {}, false, handleUserDeleteOrEdit));
      setMeta(data?.meta);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchSelectedUserLocation = async (userId) => {
    try {
      const { data } = await apiClient.get(USER_LOCATION, { id: userId });
      setUserLocation(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleAddUser = async (values) => {
    try {
      await apiClient.post(`${USER_ADD_USER}/${getAccountId()}`, {
        email: values.userEmail,
        userName: values.userName,
        passwordChanged: false,
        isSuperAdmin: true,
        password: "*******",
        role: values.role,
      });
      fetchAdminUsers();
      toast.success("Admin User added successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleUserDeleteOrEdit = async (key, userId) => {
    try {
      const { data } = await apiClient.get(`${USERS}/${userId}`);
      setSelectedUser(data);

      await fetchSelectedUserLocation(userId);

      if (key === "Delete") {
        setDialogOpen(true);
      } else if (key === "Edit") {
        setEditModalOpen(true);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleConfirmDelete = async (id) => {
    try {
      await apiClient.delete(`${ADMIN}/${id}`);
      toast.success("User deleted successfully");
      if (selectedUser?.email === getUserEmail()) {
        setTimeout(() => {
          logout();
          window.location.href = "/authentication/sign-in";
        }, 1000);
        return;
      }
      fetchAdminUsers();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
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
        fetchAdminUsers();
      } catch (error) {
        toast.error(error?.response?.data?.message);
      } finally {
        setEditModalOpen(false);
      }
    }
  };

  const handleSortChange = (columnId, sortDirection) => {
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);
  };

  const handleSearchChange = (value) => {
    setsearchValue(value);
    debounceFetch();
  };

  const debounceFetch = useAsyncDebounce(() => {
    fetchAdminUsers();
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
        <CardContent>
          <MDBox pt={1} display="flex" justifyContent="space-between">
            <MDTypography variant="h4" gutterBottom>
              Admin User Management
            </MDTypography>
            <MDButton variant="contained" color="success" onClick={openAddUserModal}>
              Add New User
            </MDButton>
          </MDBox>
          <MDBox marginTop={3}>
            <UserCard
              userData={userData}
              meta={meta}
              fetchData={fetchAdminUsers}
              entriesPerPage={entriesPerPage}
              handleEntriesPerPageChange={setEntriesPerPage}
              onSortChange={handleSortChange}
              handleSearchChange={handleSearchChange}
            />
          </MDBox>
        </CardContent>
      </Card>
      {dialogOpen && (
        <ConfirmationDialog
          text="Are you sure you want to delete this Admin user?"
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
      />
    </>
  );
};
export default React.memo(UserDetails);
