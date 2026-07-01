import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Card, CardContent, Grid } from "@mui/material";

import MDAvatar from "components/MDAvatar";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { useUser } from "context/userContext";
import MDButton from "components/MDButton";
import SendReportModal from "muiComponents/Modals/SendReportModal";
import CustomDateFilter from "components/CustomDateFilter";
import { defaultTimeFrame } from "helper";

import apiClient from "api-client";
import { useLoader } from "context/loaderContext";

const BrandProfile = () => {
  const { id } = useParams();
  const { setBreadcrumbEntity, clearBreadcrumbEntity } = useUser();
  const { showLoader } = useLoader();

  const [brand, setBrand] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [sendingReport, setSendingReport] = useState(false);
  const [customRange, setCustomRange] = useState(defaultTimeFrame);

  useEffect(() => {
    fetchBrand();

    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, clearBreadcrumbEntity]);

  const fetchBrand = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`brands/details-by-id/${id}`);
      setBrand(data);
      if (data?.id && data?.displayName) {
        setBreadcrumbEntity(data?.id, data?.displayName);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const sendReport = async (formData) => {
    try {
      setSendingReport(true);

      await apiClient.post(`reports/send/brand/${selectedBrandId}`, {
        ...customRange,
        name: formData.name,
        email: formData.email,
      });

      toast.success(` Report successfully sent to (${formData.email})`);
      closeSendReportModal();
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      setSendingReport(false);
    }
  };

  const openSendReportModal = (brandId) => {
    setSelectedBrandId(brandId);
    setIsModalOpen(true);
  };

  const closeSendReportModal = () => {
    setIsModalOpen(false);
    setSelectedBrandId(null);
  };

  return (
    <>
      <Card>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs>
              <MDBox
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="flex-start"
                mt={2}
              >
                <MDBox
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  width="100%"
                >
                  <MDTypography variant="h4" gutterBottom>
                    {brand?.displayName || "Not Available"}
                  </MDTypography>

                  <MDBox display="flex" alignItems="center" gap={2}>
                    <CustomDateFilter onChange={setCustomRange} value={customRange} />
                    <MDButton
                      onClick={(e) => {
                        openSendReportModal(id);
                      }}
                      color="success"
                      variant="gradient"
                      size="medium"
                      sx={{ fontSize: "12px" }}
                    >
                      Send Report
                    </MDButton>
                    <MDAvatar bgColor="success" size="xl" shadow="md" alt="Customer Logo" />
                  </MDBox>
                </MDBox>

                <MDBox mb={2}>
                  <MDTypography variant="body2" fontWeight="light">
                    {brand?.description || "No Description Available"}
                  </MDTypography>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="h6">Display Name:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {brand?.displayName || "Not Available"}
                  </MDTypography>

                  <MDTypography variant="h6">Email:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {brand?.email || "Not Available"}
                  </MDTypography>
                </MDBox>
              </MDBox>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <SendReportModal
        isOpen={isModalOpen}
        onClose={closeSendReportModal}
        onSend={sendReport}
        isLoading={sendingReport}
        initialValues={{
          id: brand?.id,
          email: brand?.email || "",
          name: brand?.displayName || "",
        }}
      />
    </>
  );
};

export default BrandProfile;
