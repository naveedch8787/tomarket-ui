import { useState, useEffect } from "react";
import { format } from "date-fns";

import AccessTimeIcon from "@mui/icons-material/AccessTime";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

import { useUser } from "context/userContext";
import apiClient from "api-client";
import { STRIPE_CREATE_CHECKOUT } from "api-client/endpoints";

const StripeCheckoutButton = ({ disabled, planType }) => {
  const [loading, setLoading] = useState(false);
  const { getAccountId, getSubscription } = useUser();
  const subscription = getSubscription();

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const {
        data: {
          session: { url },
        },
      } = await apiClient.post(`${STRIPE_CREATE_CHECKOUT}/${getAccountId()}`);
      window.location.replace(url);
    } catch (error) {
      console.error("Error creating checkout session:", error);
    } finally {
      setLoading(false);
    }
  };

  const subscriptionStatus = () => {
    if (subscription?.status !== "free" && subscription?.canceledAt) {
      return (
        <>
          <MDTypography {...styles.typography}>
            Cancel at : {format(new Date(subscription.canceledAt), "MMM d")}
          </MDTypography>
          <AccessTimeIcon sx={styles.icon} />
        </>
      );
    }
    if (subscription?.status === "trialing" && subscription.trialEndDate) {
      return (
        <>
          <MDTypography {...styles.typography}>
            Trialing end on : {format(new Date(subscription.trialEndDate), "MMM d")}
          </MDTypography>
          <AccessTimeIcon sx={styles.icon} />
        </>
      );
    }
    return <MDTypography {...styles.typography}>{subscription?.status}</MDTypography>;
  };

  return (
    <MDBox mt={3}>
      {subscription?.type === planType ? (
        <MDButton disabled variant="contained" color="success" sx={styles.disabledButton}>
          <MDBox display="flex" alignItems="center" justifyContent="center">
            {subscriptionStatus()}
          </MDBox>
        </MDButton>
      ) : (
        <MDButton
          onClick={handleCheckout}
          disabled={disabled || subscription?.type !== "free" || loading}
          variant="contained"
          color="success"
          sx={{
            ...styles.subscribeButton,
            cursor: disabled || loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Redirecting..." : "Subscribe"}
        </MDButton>
      )}
    </MDBox>
  );
};

const styles = {
  disabledButton: {
    padding: "12px 0",
    textTransform: "uppercase",
    fontSize: "0.875rem",
    borderRadius: "8px",
    cursor: "not-allowed",
    width: "100%",
  },
  subscribeButton: {
    padding: "12px 0",
    textTransform: "uppercase",
    fontSize: "0.875rem",
    borderRadius: "8px",
    width: "100%",
  },
  icon: {
    fontSize: "1.3rem",
    color: "black",
    mt: -0.3,
  },
  typography: {
    variant: "button",
    fontWeight: "bold",
    color: "white",
    mr: 1,
    sx: {
      textTransform: "capitalize",
    },
  },
};

export default StripeCheckoutButton;
