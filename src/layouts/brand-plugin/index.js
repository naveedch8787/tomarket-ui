import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Card } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDTooltip from "components/MDTooltip";

import { useUser } from "context/userContext";

import apiClient from "api-client";
import { AccountType } from "helper";
import {
  FAIRE_STATUS,
  FAIRE_REVOKE,
  QUICKBOOKS_AUTH,
  QUICKBOOKS,
  BUYERS_QUICKBOOKS,
  QUICKBOOKS_SAVE_TOKEN,
  QUICKBOOKS_STATUS,
} from "api-client/endpoints";

const BrandPlugins = () => {
  const {
    user: {
      user: {
        id: userId,
        account: { accountType },
      },
    },
  } = useUser();

  const [faireStatus, setFaireStatus] = useState(false);
  const [quickbooksStatus, setQuickbooksStatus] = useState(false);

  useEffect(() => {
    getFaireStatus();
    getQuickBooksStatus();
  }, []);

  const getFaireStatus = async () => {
    try {
      const {
        data: { status: faireStatus },
      } = await apiClient.get(FAIRE_STATUS);
      setFaireStatus(faireStatus);
    } catch (error) {
      console.error(error);
    }
  };

  const handleFaireLogin = () => {
    try {
      const url = `${process.env.REACT_APP_BASE_URL}faire/${userId}/auth`;
      window.open(url);

      window.addEventListener("message", (event) => {
        if (event.data == "Login Successfully") {
          toast.success(event.data);
          getFaireStatus();
        }
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleFaireRevoke = async () => {
    try {
      const response = await apiClient.post(FAIRE_REVOKE);
      if (response?.data?.success === true) {
        setFaireStatus(false);
        toast.success("Account Disconnect Successfully");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleQuickbooksRevoke = () => {};

  const sendQuickbooksToken = async (payload) => {
    try {
      const tokenResponse = await apiClient.patch(QUICKBOOKS_SAVE_TOKEN, { payload });
      if (tokenResponse) {
        toast.success("Quickbooks Login Successful");
        const url = accountType === AccountType.BRAND ? QUICKBOOKS : BUYERS_QUICKBOOKS;
        await apiClient.post(url);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleQuickbooksLogin = () => {
    try {
      window.open(process.env.REACT_APP_BASE_URL + QUICKBOOKS_AUTH, "_blank");
      window.addEventListener("message", (event) => {
        if (event.data.access_token) {
          sendQuickbooksToken(event.data);
        } else {
          console.log("Received unexpected message format:", event.data);
        }
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const getQuickBooksStatus = async () => {
    try {
      const {
        data: { status: quickbookStatus },
      } = await apiClient.get(QUICKBOOKS_STATUS);
      setQuickbooksStatus(quickbookStatus);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Card sx={{ mt: 4 }}>
      <MDBox mx={2} my={2}>
        <MDTypography variant="h4" gutterBottom>
          Plugins
        </MDTypography>
      </MDBox>
      <MDBox>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" mx={2} my={2}>
          <MDTypography variant="h5" gutterBottom>
            Faire
            {faireStatus && (
              <MDTooltip title="Connected">
                <CheckCircleIcon style={{ paddingTop: 6, marginLeft: 6, color: "#009C4B" }} />
              </MDTooltip>
            )}
          </MDTypography>
          <MDBox>
            <MDButton
              onClick={faireStatus ? handleFaireRevoke : handleFaireLogin}
              variant="contained"
              color="success"
              disableRipple
            >
              {faireStatus ? "Disconnect" : "Connect"}
            </MDButton>
          </MDBox>
        </MDBox>
      </MDBox>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" mx={2} my={2}>
        <MDTypography variant="h5" gutterBottom>
          Quickbooks
          {quickbooksStatus && (
            <MDTooltip title="Connected">
              <CheckCircleIcon style={{ paddingTop: 6, marginLeft: 6, color: "#009C4B" }} />
            </MDTooltip>
          )}
        </MDTypography>
        <MDBox>
          <MDButton
            onClick={quickbooksStatus ? handleQuickbooksRevoke : handleQuickbooksLogin}
            variant="contained"
            color="success"
            disableRipple
            disabled={quickbooksStatus}
          >
            {quickbooksStatus ? "Disconnect" : "Connect"}
          </MDButton>
        </MDBox>
      </MDBox>
    </Card>
  );
};

export default BrandPlugins;
