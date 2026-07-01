import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";
import { Grid } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MasterCard from "../MasterCard";
import PricingPlans from "../PricingPlans";
import apiClient from "api-client";
import {
  CARD_DETAILS,
  STRIPE_CANCEL_SUBSCRIPTION,
  STRIPE_SUBSCRIPTION,
} from "api-client/endpoints";
import { useUser } from "context/userContext";
import ConfirmationDialog from "layouts/contentOrganization/components/Modals";
import { useLoader } from "context/loaderContext";

const PaymentDetails = () => {
  const { showLoader } = useLoader();
  const { getAccountId, getSubscription, updateSubscription } = useUser();
  const [searchParams] = useSearchParams();
  const subscription = getSubscription();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [card, setCard] = useState(null);
  const sessionId = searchParams.get("session_id");

  const fetchData = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(CARD_DETAILS + `/${getAccountId()}`);
      setCard(data || null);
    } catch (error) {
      setCard(null);
    } finally {
      showLoader(false);
    }
  };

  const fetchSubscription = async () => {
    try {
      const { data: response } = await apiClient.get(STRIPE_SUBSCRIPTION + `/${getAccountId()}`);
      updateSubscription(response);
    } catch (error) {
      console.error("Error in fetching subscription details:", error);
    }
  };

  useEffect(() => {
    fetchData();
    fetchSubscription();
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    fetchSubscription();
  }, [sessionId]);

  const openConfirmationDialog = () => setDialogOpen(true);

  const handleCancelDelete = () => setDialogOpen(false);

  const handleCancelSubscription = async () => {
    try {
      showLoader(true);
      const { data: response } = await apiClient.post(
        `${STRIPE_CANCEL_SUBSCRIPTION}/${getAccountId()}`
      );
      toast.success(response.message);
      setDialogOpen(false);
      fetchSubscription();
    } catch (error) {
      console.error("Error canceling subscription:", error);
    } finally {
      showLoader(false);
    }
  };

  const daysInTrialEnd = (trialEndDate) => {
    const nowTimestamp = new Date().getTime();
    const trialEndTimestamp = new Date(trialEndDate).getTime();
    const timeDiff = trialEndTimestamp - nowTimestamp;
    return Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  };

  const remainingDays = subscription ? daysInTrialEnd(subscription.trialEndDate) : null;

  return (
    <>
      <Grid container spacing={2} p={3}>
        <Grid item xs={12}>
          <MDBox display="flex" flexDirection="column" gap={3} mb={3}>
            <MDBox display="flex" justifyContent="space-between">
              <MDTypography variant="h6">Payment Plans</MDTypography>
              {subscription?.type === "free" && remainingDays > -1 && (
                <MDBox display="flex" alignItems="center">
                  <MDTypography variant="h6" color="textSecondary">
                    Free Trial ends
                  </MDTypography>
                  <MDTypography variant="h6" color="success" fontWeight="bold" ml={1}>
                    {remainingDays === 0
                      ? "Today"
                      : remainingDays === 1
                      ? "Tomorrow"
                      : `in ${remainingDays} Days`}
                  </MDTypography>
                </MDBox>
              )}
            </MDBox>
            <PricingPlans />
          </MDBox>
          <MDBox display="flex" flexDirection="column" gap={3} mb={3}>
            <MDTypography variant="h6">Card Details</MDTypography>
            <MDBox maxWidth="400px">
              {card ? (
                <MasterCard card={card} />
              ) : (
                <MDTypography variant="body2">No card details available</MDTypography>
              )}
            </MDBox>
          </MDBox>
          <MDBox display="flex" justifyContent="end" alignItems="center">
            {subscription?.type !== "free" && !subscription?.canceledAt && (
              <MDBox>
                <MDButton onClick={openConfirmationDialog} variant="contained" color="error">
                  Cancel Subscription
                </MDButton>
              </MDBox>
            )}
          </MDBox>
        </Grid>
      </Grid>
      <ConfirmationDialog
        text="Are you sure you want to Cancel Subscription?"
        isOpen={dialogOpen}
        onClose={handleCancelDelete}
        onConfirm={handleCancelSubscription}
      />
    </>
  );
};

export default PaymentDetails;
