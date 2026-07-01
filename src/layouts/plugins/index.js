import { useEffect, useState } from "react";
import { Card, Grid } from "@mui/material";

import { toast } from "react-toastify";
import WixIcon from "@mui/icons-material/Web";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDTooltip from "components/MDTooltip";

import { useUser } from "context/userContext";
import { AccountType } from "helper";
import {
  QUICKBOOKS_AUTH,
  QUICKBOOKS_SAVE_TOKEN,
  QUICKBOOKS,
  BUYERS_QUICKBOOKS,
  QUICKBOOKS_STATUS,
} from "api-client/endpoints";
import apiClient from "api-client";

const mapPlugin = ["WIX Store", "Shopify Store", "WordPress Store", "Squarespace Store"];
const erpPlugins = ["Quickbooks", "XERO"];

const Plugins = () => {
  const [quickbooksStatus, setQuickbooksStatus] = useState(false);

  const {
    user: {
      user: {
        account: { accountType },
      },
    },
  } = useUser();

  useEffect(() => {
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

    getQuickBooksStatus();
  }, []);

  const handleClicked = (e, name) => {
    e.preventDefault();
    if (name === "Shopify Store") {
      window.open("https://admin.shopify.com/store/quickstart-26de50cb/apps/map-app-6", "_blank");
    } else if (name === erpPlugins[0]) {
      handleQuickbooksLogin();
    }
  };

  const sendQuickbooksToken = async (payload) => {
    try {
      const tokenResponse = await apiClient.patch(QUICKBOOKS_SAVE_TOKEN, { payload });
      if (tokenResponse) {
        toast.success("Quickbooks Login Successful");
        const url = accountType === AccountType.DISTRIBUTOR ? QUICKBOOKS : BUYERS_QUICKBOOKS;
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

  return (
    <Card>
      <MDBox mx={2} my={2}>
        <MDTypography>ERP Plugins</MDTypography>
      </MDBox>
      <Grid container spacing={1} justifyContent="start" alignItems="center" mx={2} my={2}>
        {erpPlugins?.map((erp, index) => {
          const isQuickbooksDisabled = quickbooksStatus && erp === "Quickbooks";

          return (
            <Grid key={index} item xs={12} sm={6} md={4} lg={4}>
              <MDButton
                type="button"
                onClick={(e) => handleClicked(e, erp)}
                color="success"
                variant="contained"
                startIcon={<WixIcon />}
                disabled={erp === "Quickbooks" ? isQuickbooksDisabled : true}
                sx={{ mb: 1 }}
              >
                {erp}
              </MDButton>
              {isQuickbooksDisabled && (
                <MDTooltip title="Connected">
                  <CheckCircleIcon style={{ marginLeft: 6, color: "#009C4B" }} />
                </MDTooltip>
              )}
            </Grid>
          );
        })}
      </Grid>
      <MDBox mx={2} my={2}>
        <MDTypography>Map Plugins</MDTypography>
      </MDBox>
      <Grid container spacing={1} justifyContent="start" alignItems="center" mx={2} my={2}>
        {mapPlugin?.map((map, index) => {
          return (
            <Grid key={index} item xs={12} sm={6} md={4} lg={4} my={1}>
              <MDButton
                type="button"
                onClick={(e) => handleClicked(e, map)}
                color="success"
                variant="contained"
                disabled={true}
                startIcon={<WixIcon />}
              >
                {map}
              </MDButton>
            </Grid>
          );
        })}
      </Grid>
    </Card>
  );
};

export default Plugins;
