import { useState, useEffect } from "react";
import { toast } from "react-toastify";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import InfoCard from "muiComponents/Cards/InfoCards/InfoCard";

import ChangePasswordModal from "../../Modals/ChangePasswordModal.js";
import Maps from "google/Map";
import apiClient from "api-client";

import { ADMIN_LOCATIONS, BRANDS, DISTRIBUTORS_LIST } from "api-client/endpoints";
import { useUser } from "context/userContext/index.js";
import { useFunText } from "hooks/useFunText.js";
import { useLoader } from "context/loaderContext/index.js";

const SuperAdminDashboard = () => {
  const [totalDistributors, setTotalDistributors] = useState(0);
  const [totalBrands, setTotalBrands] = useState(0);
  const [updatedMarker, setUpdatedMarker] = useState([]);

  const { getFunText } = useFunText();
  const { getAccount } = useUser();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchBrands();
    fetchDistributors();
    fetchBuyersLocation();
  }, []);

  useEffect(() => {
    const shouldShowToast = localStorage.getItem("showWelcomeToast");

    if (shouldShowToast) {
      localStorage.removeItem("showWelcomeToast");
      toast.success(getFunText("welcome", { User: getAccount()?.accountName }));
    }
  }, []);

  const fetchBrands = async () => {
    try {
      showLoader(true);
      const brandsResponse = await apiClient.get(BRANDS);
      setTotalBrands(brandsResponse?.data?.length);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchDistributors = async () => {
    try {
      showLoader(true);
      const distributorsResponse = await apiClient.get(DISTRIBUTORS_LIST);
      setTotalDistributors(distributorsResponse?.data?.length);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };
  const fetchBuyersLocation = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(ADMIN_LOCATIONS);
      setUpdatedMarker(data);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const dashCardData = [
    {
      title: "Total Brands",
      value: `${totalBrands}`,
    },
    {
      title: "Total Distributors",
      value: `${totalDistributors}`,
    },
  ];

  return (
    <MDBox py={3}>
      <Grid container spacing={3}>
        {dashCardData?.map((data, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <InfoCard {...data} />
          </Grid>
        ))}
      </Grid>
      <MDBox mt={4.5}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <MDBox p={2}>
                <Maps data={updatedMarker} />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      <ChangePasswordModal />
    </MDBox>
  );
};

export default SuperAdminDashboard;
