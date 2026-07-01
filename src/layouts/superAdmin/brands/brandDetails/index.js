import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Card, Switch, FormControlLabel } from "@mui/material";
import { useAsyncDebounce } from "react-table";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDDatePicker from "components/MDDatePicker";
import { useUser } from "context/userContext";
import { usersDetailTable } from "layouts/superAdmin/components/usersDetailTable";
import ProductTable from "layouts/products/ProductTable";
import AddUserModal from "../../addUser/addUserModal";
import UserCard from "layouts/superAdmin/components/userCard";
import FeedCard from "layouts/superAdmin/components/feedCard";
import { handleImpersonating, UserRole, Pagination, handleSorting } from "helper";
import AvailableBrands from "../availableBrands";
import MergedBrands from "../mergedBrands";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import { ResetPasswordByAdmin } from "./ResetPasswordByAdmin";

import apiClient from "api-client";
import { BRANDS } from "api-client/endpoints";
import { useLoader } from "context/loaderContext";

const BrandDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const { showLoader } = useLoader();
  const { accountId } = location.state || {};

  const { impersonate, setBreadcrumbEntity, clearBreadcrumbEntity } = useUser();
  const [brandName, setBrandName] = useState(null);
  const [userData, setUserData] = useState({ columns: [], rows: [] });
  const [lastUpdated, setLastUpdated] = useState(null);
  const [userMeta, setUserMeta] = useState();
  const [isOn, setIsOn] = useState(false);
  const [buyersCap, setBuyersCap] = useState(0);
  const [chargePeriodEndDate, setChargePeriodEndDate] = useState("");
  const [resetPasswordModalOpen, setResetPasswordModalOpen] = useState(false);
  const [selectedUserEmail, setSelectedUserEmail] = useState(false);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [refetchAvailableBrands, setRefetchAvailableBrands] = useState(() => () => {});
  const [refetchMergedBrands, setRefetchMergedBrands] = useState(() => () => {});
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  useEffect(() => {
    fetchBrandUsers();
    fetchBrandStatus();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, clearBreadcrumbEntity, entriesPerPage, sortBy, sortOrder]);

  const fetchBrandUsers = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`brands/users/${id}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
      });
      setBrandName(data);
      if (data?.id && data?.name) {
        setBreadcrumbEntity(data.id, data.name);
      }
      setIsOn(data?.account?.buyersCharge);
      setBuyersCap(data?.account?.buyersCap);
      setChargePeriodEndDate(data?.account?.chargePeriodEndAt);
      setUserMeta(data?.meta);
      setUserData(
        usersDetailTable(
          data?.account?.users,
          handleImpersonate,
          true,
          {},
          handleResetPasswordByAdmin
        )
      );
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchBrandStatus = async () => {
    try {
      const { date } = await apiClient.get(`${BRANDS}/lastUpdate/${id}`);
      setLastUpdated(date);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleImpersonate = async (id) => {
    try {
      const { data } = await handleImpersonating(id);
      impersonate(data);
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
      fetchBrandUsers();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleToggle = async () => {
    try {
      setLoading(true);
      await apiClient.patch(`accounts/${accountId}`, {
        buyersCharge: !isOn,
        ...(isOn && { chargePeriodEndAt: null }),
      });
      setIsOn((prev) => !prev);
      if (!isOn) {
        setChargePeriodEndDate(null);
      }
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = async (value) => {
    try {
      setLoading(true);
      const { data } = await apiClient.patch(`accounts/${accountId}`, { chargePeriodEndAt: value });
      setChargePeriodEndDate(data?.chargePeriodEndAt);
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyersCap = async (value) => setBuyersCap(value);

  const saveBuyersCap = async () => {
    try {
      if (buyersCap === "") return;
      setLoading(true);
      const { data } = await apiClient.patch(`accounts/${accountId}`, { buyersCap });
      setBuyersCap(data?.buyersCap);
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) => {
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBrandUsers();
  };

  const debounceFetchBrandUsers = useAsyncDebounce(() => {
    fetchBrandUsers();
  }, 300);

  const validateBuyersCap = (e) => {
    const isValid = /^[0-9]$/.test(e.data);
    if (!isValid) {
      e.preventDefault();
    }
  };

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
          {brandName?.name && (
            <MDTypography variant="h5" gutterBottom>
              {brandName?.name}
            </MDTypography>
          )}
          <MDButton variant="contained" color="success" onClick={openAddUserModal}>
            Add New User
          </MDButton>
        </MDBox>
      </Card>
      <MDBox marginTop={3}>
        <Card>
          <MDBox m={4} display="flex" justifyContent="space-between">
            <MDTypography variant="h5">Charge $1/Customers</MDTypography>
            <MDBox display="flex" alignItems="center" gap={3}>
              <MDDatePicker
                label="Customer charges start at"
                disabled={isOn}
                value={chargePeriodEndDate}
                onChange={handleDateChange}
                minDate={new Date()}
              />
              <FormControlLabel
                control={<Switch checked={isOn} onChange={handleToggle} />}
                label={isOn ? "On" : "Off"}
              />
            </MDBox>
          </MDBox>
          <MDBox mx={4} display="flex" justifyContent="space-between">
            <MDTypography variant="h5" mt={2}>
              Add Max Cap
            </MDTypography>
            <MDBox display="flex" justifyContent="space-between">
              <MDInput
                margin="normal"
                label="Customers Cap"
                name="cap"
                type="number"
                variant="outlined"
                onChange={(e) => handleBuyersCap(e.target.value)}
                value={buyersCap || ""}
                disabled={!isOn}
                onBeforeInput={validateBuyersCap}
                sx={styles.buyersCap}
              />
              <MDBox m={2}>
                <MDButton
                  disabled={!isOn}
                  type="submit"
                  variant="gradient"
                  color="success"
                  onClick={saveBuyersCap}
                >
                  Save
                </MDButton>
              </MDBox>
            </MDBox>
          </MDBox>
        </Card>
      </MDBox>
      <MDBox marginTop={3}>
        <Card>
          <UserCard
            userData={userData}
            meta={userMeta}
            fetchData={fetchBrandUsers}
            entriesPerPage={entriesPerPage}
            handleEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            onSortChange={handleSortChange}
            handleSearchChange={handleSearchChange}
            canSearch
          />
        </Card>
      </MDBox>

      <MDBox marginTop={3}>
        <FeedCard lastUpdated={lastUpdated} />
      </MDBox>
      {(brandName?.type === "parent" || brandName?.type === null) && (
        <MDBox marginTop={3}>
          <AvailableBrands
            brandId={id}
            refetchMergedBrands={refetchMergedBrands}
            registerRefetch={(callback) => setRefetchAvailableBrands(() => callback)}
          />
        </MDBox>
      )}
      {(brandName?.type === "parent" || brandName?.type === null) && (
        <MDBox marginTop={3}>
          <MergedBrands
            brandId={id}
            refetchAvailableBrands={refetchAvailableBrands}
            registerRefetch={(callback) => setRefetchMergedBrands(() => callback)}
          />
        </MDBox>
      )}
      <MDBox marginTop={3}>{id && <ProductTable isBrand={true} brandId={Number(id)} />}</MDBox>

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
        userType={UserRole.BrandAdmin}
        open={isAddUserModalOpen}
        onClose={closeAddUserModal}
      />
    </>
  );
};

export default BrandDetails;

const styles = {
  buyersCap: {
    "& input::-webkit-outer-spin-button": {
      WebkitAppearance: "none",
      margin: 0,
    },
    "& input::-webkit-inner-spin-button": {
      WebkitAppearance: "none",
      margin: 0,
    },
  },
};
