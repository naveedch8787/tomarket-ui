import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, Grid, Switch, FormControlLabel } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import { useUser } from "context/userContext";
import ConfettiExplosion from "react-confetti-explosion";
import apiClient from "api-client";
import { ACCOUNTS, DISTRIBUTOR_DETAILS } from "api-client/endpoints";
import DeleteAccountModal from "muiComponents/Modals/DeleteAccountModal";
import PasswordChangeModal from "muiComponents/Modals/PasswordChangeModal";

const Settings = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const navigate = useNavigate();
  const { logout, updateUser, user, getAccount, getUserId } = useUser();
  const [distributorName, setDistributorName] = useState("");
  const [confetti, setConfetti] = useState(false);
  const [is86Fun, setIs86Fun] = useState(user?.user?.is86Fun ?? false);
  const account = getAccount();
  const enableAccountDeletion = account?.accountDeletion;
  const profileDetails = {
    email: user?.user?.email ?? "",
    name: distributorName ?? "",
    address: account?.mailingAddress ?? "No address provided",
  };
  const userId = getUserId();
  useEffect(() => {
    const fetchDistributorDetails = async () => {
      try {
        const { data } = await apiClient.get(DISTRIBUTOR_DETAILS + `/${userId}`);
        setDistributorName(data.name);
      } catch (error) {
        toast.error(error?.response?.data || error?.message);
      }
    };

    fetchDistributorDetails();
  }, []);

  const handleAccountDelete = () => setDialogOpen(true);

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

  const handleOpenChangePasswordModal = () => setChangePasswordModalOpen(true);

  const handleCancelChangePassword = () => setChangePasswordModalOpen(false);

  return (
    <>
      <Card sx={{ p: 2 }}>
        <MDTypography variant="h4">Settings</MDTypography>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <MDBox mt={1}>
            <MDTypography variant="h4">Profile Detail</MDTypography>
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

      {enableAccountDeletion && (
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
      )}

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
