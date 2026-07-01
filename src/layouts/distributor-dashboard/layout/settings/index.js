import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, FormControlLabel, IconButton, Icon, Switch, Grid } from "@mui/material";
import ConfettiExplosion from "react-confetti-explosion";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDTooltip from "components/MDTooltip";
import { useUser } from "context/userContext";

import apiClient from "api-client";
import { ACCOUNTS, DISTRIBUTOR_NAME_UPDATE, DISTRIBUTOR_DETAILS } from "api-client/endpoints";
import LinkIntegration from "layouts/settings/LinkIntegration";
import EditBusinessNameModal from "muiComponents/Modals/EditBusinessNameModal";
import DeleteAccountModal from "muiComponents/Modals/DeleteAccountModal";
import PasswordChangeModal from "muiComponents/Modals/PasswordChangeModal";

const Settings = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [distributorName, setDistributorName] = useState("");
  const { logout, user, getAccount, getAccountId, getUserId, updateUser, updateAccount } =
    useUser();
  const account = getAccount();
  const navigate = useNavigate();
  const [is86Fun, setIs86Fun] = useState(user?.user?.is86Fun ?? false);
  const [enableAccountDeletion, setEnableAccountDeletion] = useState(
    account.accountDeletion ?? false
  );

  const profileDetails = {
    email: user?.user?.email ?? "",
    name: distributorName ?? "",
    address: account?.mailingAddress ?? "No address provided",
  };

  useEffect(() => {
    const fetchDistributorDetails = async () => {
      try {
        const { data } = await apiClient.get(DISTRIBUTOR_DETAILS + `/${getUserId()}`);
        setDistributorName(data.name);
      } catch (error) {
        toast.error(error?.response?.data || error?.message);
      }
    };

    if (getUserId()) fetchDistributorDetails();
  }, []);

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

  const handleEditDistributorName = () => setEditModalOpen(true);

  const handleOpenChangePasswordModal = () => setChangePasswordModalOpen(true);

  const handleSaveDistributorName = async (values) => {
    try {
      await apiClient.patch(DISTRIBUTOR_NAME_UPDATE + `/${getUserId()}`, {
        distributorName: values.name,
      });
      setDistributorName(values?.name);
      toast.success("Distributor name updated successfully");
      setEditModalOpen(false);
    } catch (error) {
      toast.error(error?.response?.data || error?.message);
    }
  };

  const handleCancelEdit = () => setEditModalOpen(false);

  const handleCancelChangePassword = () => setChangePasswordModalOpen(false);

  const handle86FunChange = async () => {
    try {
      const { data } = await apiClient.patch(`users/${getUserId()}`, { is86Fun: !is86Fun });
      setConfetti(!is86Fun);
      setIs86Fun((prev) => !prev);
      updateUser({ ...user.user, is86Fun: data?.is86Fun ?? false });
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
    }
  };

  const handleAccountDeletionToggle = async () => {
    try {
      const { data } = await apiClient.patch(`${ACCOUNTS}/${getAccountId()}`, {
        accountDeletion: !enableAccountDeletion,
      });
      updateAccount(data);
      setEnableAccountDeletion((prev) => !prev);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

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
                  <IconButton
                    variant="gradient"
                    color="success"
                    onClick={handleEditDistributorName}
                  >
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

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <MDTypography variant="h5" sx={{ mt: 1 }}>
                Account Deletion Option
              </MDTypography>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={enableAccountDeletion}
                    onChange={handleAccountDeletionToggle}
                    color="primary"
                  />
                }
                label="Allow Account Deletion"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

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

      <EditBusinessNameModal
        businessName={distributorName}
        onSave={handleSaveDistributorName}
        onCancel={handleCancelEdit}
        isOpen={editModalOpen}
        onClose={handleCancelEdit}
      />

      <PasswordChangeModal isOpen={changePasswordModalOpen} onClose={handleCancelChangePassword} />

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
