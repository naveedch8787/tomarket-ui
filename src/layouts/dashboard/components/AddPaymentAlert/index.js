import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import CloseIcon from "@mui/icons-material/Close";
import { Modal, IconButton } from "@mui/material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { useUser } from "context/userContext";

const AddPaymentAlert = ({ onClose, trialEnded, showModal }) => {
  const {
    user: {
      user: {
        account: { trialStartDate },
      },
    },
  } = useUser();
  const navigate = useNavigate();
  const [trialEndDate, setTrialEndDate] = useState("");

  useEffect(() => {
    if (trialStartDate) {
      const trialStart = new Date(trialStartDate);
      const trialEnd = new Date(trialStart);
      trialEnd.setDate(trialStart.getDate() + 30);

      const formattedTrialEndDate = trialEnd.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      setTrialEndDate(formattedTrialEndDate);
    }
  }, [trialStartDate]);

  const handleRedirectToPayments = () => {
    navigate("/settings");
    onClose();
  };

  const handleCloseModal = () => {
    if (trialEnded) return;
    onClose();
  };

  return (
    <Modal
      open={showModal}
      onClose={handleCloseModal}
      sx={{
        backdropFilter: "blur(3px)",
        backgroundColor: "rgba(92, 92, 92, 0.5)",
      }}
    >
      <MDBox
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "90%",
          maxWidth: 500,
          bgcolor: "background.paper",
          boxShadow: 28,
          p: 4,
          borderRadius: 2,
          textAlign: "center",
          outline: "none",
        }}
      >
        {!trialEnded && (
          <IconButton sx={{ position: "absolute", top: 8, right: 8 }} onClick={handleCloseModal}>
            <CloseIcon />
          </IconButton>
        )}

        {trialEnded ? (
          <MDTypography variant="h5" gutterBottom>
            ⏳ Your trial period has ended.
          </MDTypography>
        ) : (
          <MDTypography variant="h5" gutterBottom>
            🌟 Your trial ends on {trialEndDate}.
          </MDTypography>
        )}
        <MDTypography variant="body1" gutterBottom>
          Please proceed to the payments tab to{" "}
          {trialEnded ? "continue using the application" : "add payment details"}.
        </MDTypography>
        <MDBox mt={3}>
          <MDButton
            variant="contained"
            color="success"
            fullWidth
            onClick={handleRedirectToPayments}
          >
            Go to Payments
          </MDButton>
        </MDBox>
      </MDBox>
    </Modal>
  );
};

export default AddPaymentAlert;
