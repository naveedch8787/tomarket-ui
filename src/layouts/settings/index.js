import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Checkbox,
  IconButton,
  Icon,
  Switch,
  Grid,
} from "@mui/material";
import ConfettiExplosion from "react-confetti-explosion";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDTooltip from "components/MDTooltip";
import { useUser } from "context/userContext";

import UserDetails from "./UserDetails";
import apiClient from "api-client";
import { ACCOUNTS, BRAND_NAME_UPDATE, BRAND_DETAILS } from "api-client/endpoints";
import LinkIntegration from "./LinkIntegration";
import EditBusinessNameModal from "muiComponents/Modals/EditBusinessNameModal";
import DeleteAccountModal from "muiComponents/Modals/DeleteAccountModal";
import Reports from "./Reports";
import { useFunText } from "hooks/useFunText";
import PasswordChangeModal from "muiComponents/Modals/PasswordChangeModal";
import { UserRole } from "helper";
import BrandPlugins from "layouts/brand-plugin";
import PaymentDetails from "layouts/billing/components/PaymentDetails";
import PaymentHistoryTable from "layouts/billing/components/PaymentHistoryTable";
import UserDefaultConfigsCard from "./components/UserDefaultConfigsCard";

const options = ["daily", "weekly", "monthly"];

const Settings = () => {
  const [selectedOption, setSelectedOption] = useState("daily");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [brandName, setBrandName] = useState("");
  const { logout, user, getAccount, updateUser } = useUser();
  const [is86Fun, setIs86Fun] = useState(user?.user?.is86Fun ?? false);
  const navigate = useNavigate();
  const account = getAccount();
  const userId = user?.user?.id;
  const accountId = account?.id;
  const { getFunText } = useFunText();
  const userRole = user?.user?.role ?? "";

  const profileDetails = {
    email: user?.user?.email ?? "",
    name: brandName ?? "",
    address: account?.mailingAddress ?? "No address provided",
  };

  useEffect(() => {
    const fetchBrandDetails = async () => {
      try {
        const { data } = await apiClient.get(BRAND_DETAILS + `/${userId}`);
        setBrandName(data.name);
      } catch (error) {
        toast.error(error?.response?.data || error?.message);
      }
    };

    if (userId) {
      fetchBrandDetails();
    }
  }, [userId]);

  const handleCheckboxChange = (option) => () => setSelectedOption(option);

  const handleAccountDelete = () => setDialogOpen(true);

  const handleConfirmDelete = async () => {
    setDialogOpen(false);
    try {
      await apiClient.delete(ACCOUNTS);
      toast.success("Account deleted successfully");
      logout();
      navigate("/authentication/sign-in");
    } catch (error) {
      toast.error(error?.response?.data || error?.message);
    }
  };

  const handleCancelDelete = () => setDialogOpen(false);

  const handleEditBrandName = () => setEditModalOpen(true);

  const handleSaveBrandName = async (values) => {
    try {
      await apiClient.patch(BRAND_NAME_UPDATE + `/${userId}`, {
        brandName: values.name,
      });
      setBrandName(values?.name);
      toast.success("Brand name updated successfully");
      setEditModalOpen(false);
    } catch (error) {
      toast.error(error?.response?.data || error?.message);
    }
  };

  const handleCancelEdit = () => setEditModalOpen(false);

  const handle86FunChange = async () => {
    try {
      const { data } = await apiClient.patch(`users/${userId}`, { is86Fun: !is86Fun });
      setConfetti(!is86Fun);
      setIs86Fun((prev) => !prev);
      updateUser({ ...user.user, ...data });
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    }
  };
  const handleOpenChangePasswordModal = () => setChangePasswordModalOpen(true);

  const handleCancelChangePassword = () => setChangePasswordModalOpen(false);

  return (
    <>
      <Card sx={{ p: 2 }}>
        <MDTypography variant="h4">Settings</MDTypography>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" width="100%">
            <MDTypography variant="h4" gutterBottom>
              Profile Detail
            </MDTypography>
            <MDBox display="flex">
              <MDBox mb={2}>
                <MDTooltip title="Edit Profile" arrow={false}>
                  <IconButton variant="gradient" color="success" onClick={handleEditBrandName}>
                    <Icon>editIcon</Icon>
                  </IconButton>
                </MDTooltip>
              </MDBox>
            </MDBox>
          </MDBox>
          <MDBox my={2}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={2}>
                <MDTypography variant="h5">Business Name :</MDTypography>
              </Grid>
              <Grid item xs={12} sm={10}>
                <MDTypography variant="body2">{profileDetails.name}</MDTypography>
              </Grid>
              <Grid item xs={12} sm={2}>
                <MDTypography variant="h5">Email :</MDTypography>
              </Grid>
              <Grid item xs={12} sm={10}>
                <MDTypography variant="body2">{profileDetails.email}</MDTypography>
              </Grid>
              <Grid item xs={12} sm={2}>
                <MDTypography variant="h5">Address :</MDTypography>
              </Grid>
              <Grid item xs={12} sm={10}>
                <MDTypography variant="body2">{profileDetails.address}</MDTypography>
              </Grid>
              <Grid item xs={12} sm={2}>
                <MDTypography variant="h5">86 Fun</MDTypography>
              </Grid>
              <Grid item xs={12} sm={10}>
                <MDBox>
                  <FormControlLabel
                    control={<Switch checked={is86Fun} onChange={handle86FunChange} />}
                    label={is86Fun ? "On" : "Off"}
                  />
                  {confetti && (
                    <ConfettiExplosion
                      onComplete={() => setConfetti(false)}
                      particleCount={30}
                      width={400}
                    />
                  )}
                </MDBox>
              </Grid>
            </Grid>
          </MDBox>
        </CardContent>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <MDTypography variant="h4" gutterBottom>
            Reports
          </MDTypography>
          <Reports accountId={accountId} />
        </CardContent>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <MDTypography variant="h4" gutterBottom>
            {getFunText("settings.notifications")}
          </MDTypography>
          <FormControl component="fieldset">
            {options.map((option) => (
              <FormControlLabel
                key={option}
                control={
                  <Checkbox
                    checked={selectedOption === option}
                    onChange={handleCheckboxChange(option)}
                  />
                }
                label={option.charAt(0).toUpperCase() + option.slice(1)}
              />
            ))}
          </FormControl>
        </CardContent>
      </Card>

      {userRole === UserRole.BrandAdmin && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <UserDetails />
          </CardContent>
        </Card>
      )}

      <Card sx={{ mt: 4 }}>
        <PaymentDetails />
        <PaymentHistoryTable />
      </Card>

      <BrandPlugins />

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <LinkIntegration />
        </CardContent>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Grid container alignItems="center" spacing={2}>
            <Grid item xs={6}>
              <MDTypography variant="h5">Change Password</MDTypography>
            </Grid>
            <Grid item xs={6}>
              <MDButton
                sx={{ float: "right" }}
                variant="contained"
                color="success"
                onClick={handleOpenChangePasswordModal}
              >
                Change Password
              </MDButton>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <UserDefaultConfigsCard sx={{ mt: 4 }} />

      <Card sx={{ mt: 4, border: "2px solid red", borderRadius: "12px" }}>
        <CardContent>
          <Grid container alignItems="center" spacing={2}>
            <Grid item xs={6}>
              <MDTypography variant="h5">Delete Account</MDTypography>
            </Grid>
            <Grid item xs={6}>
              <MDButton
                sx={{ float: "right" }}
                variant="contained"
                color="error"
                onClick={handleAccountDelete}
              >
                Delete Account
              </MDButton>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <PasswordChangeModal isOpen={changePasswordModalOpen} onClose={handleCancelChangePassword} />

      <EditBusinessNameModal
        businessName={brandName}
        onSave={handleSaveBrandName}
        onCancel={handleCancelEdit}
        isOpen={editModalOpen}
        onClose={handleCancelEdit}
      />

      <DeleteAccountModal
        isOpen={dialogOpen}
        onCancel={handleCancelDelete}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default Settings;
