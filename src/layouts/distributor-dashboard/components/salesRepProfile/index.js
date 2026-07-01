import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Grid, Card, CardContent } from "@mui/material";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";

import apiClient from "api-client";
import { useUser } from "context/userContext";
import GooglePlacesAutocomplete from "google/GooglePlacesAutocomplete";

import MDBox from "components/MDBox";
import MDAvatar from "components/MDAvatar";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import SendReportModal from "muiComponents/Modals/SendReportModal";
import CustomDateFilter from "components/CustomDateFilter";
import { getLocationObject, formatLocation, defaultTimeFrame } from "helper";
import { useLoader } from "context/loaderContext";

const SalesRepProfile = ({ heatMapDateRange = defaultTimeFrame }) => {
  const { id } = useParams();
  const { setBreadcrumbEntity, clearBreadcrumbEntity } = useUser();
  const [salesRep, setSalesRep] = useState({});
  const navigate = useNavigate();
  const { showLoader } = useLoader();

  const addingLocation = () => setIsAdding(true);
  const [sendingReport, setSendingReport] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [locationData, setLocationData] = useState(salesRep?.location);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customRange, setCustomRange] = useState(heatMapDateRange);

  const validationSchema = Yup.object({
    mailingAddress: Yup.string().required("Mailing Address is required"),
  });

  useEffect(() => {
    fetchSalesRepDetails();
    fetchSalesRepCustomerCount();
    fetchSalesRepTopCustomer();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id]);

  useEffect(() => {
    setLocationData(salesRep.location);
  }, [salesRep.location]);

  const fetchSalesRepDetails = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`sales-rep/${id}/user-details`);
      setSalesRep(data);

      if (data?.id && data?.userName) {
        setBreadcrumbEntity(data?.id, data?.userName);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchSalesRepCustomerCount = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`sales-rep/${id}/customers-count`);
      setSalesRep((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchSalesRepTopCustomer = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`sales-rep/${id}/top-customer`);
      setSalesRep((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const initialValues = {
    mailingAddress: salesRep?.location ? formatLocation(salesRep?.location) : "",
  };

  const openSendReportModal = () => setIsModalOpen(true);

  const closeSendReportModal = () => setIsModalOpen(false);

  const sendReport = async (formData) => {
    try {
      setSendingReport(true);

      await apiClient.post(`reports/send/salesRep/${id}`, {
        ...customRange,
        name: formData.name,
        email: formData.email,
      });

      toast.success(`Report successfully sent to (${formData.email})`);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      setSendingReport(false);
    }
  };

  const handleSaveLocation = async (values, { setSubmitting }) => {
    try {
      await apiClient.patch("locations/user" + `/${id}`, locationData);
      setSalesRep((prev) => ({ ...prev, location: locationData }));
      let Message =
        salesRep?.location && formatLocation(salesRep?.location)
          ? "Location Updated Successfully"
          : "Location Added Successfully";
      toast.success(getFunText("notifications.toastSuccess", { Message }));
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setSubmitting(false);
      setIsAdding(false);
    }
  };

  const handleCustomerClick = (customerId) => navigate(`/customers/${customerId}`);

  const handlePlaceSelected = (place, setFieldValue) => {
    const location = getLocationObject(place);
    setLocationData(location);
    setFieldValue("mailingAddress", formatLocation(location));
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
                  <MDBox
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    width="100%"
                    gap={2}
                  >
                    <MDTypography variant="h4" gutterBottom>
                      {salesRep?.userName || "Not Available"}
                    </MDTypography>

                    <MDBox display="flex" alignItems="center" gap={2}>
                      <CustomDateFilter onChange={setCustomRange} value={customRange} />
                      <MDButton
                        onClick={() => openSendReportModal(id)}
                        color="success"
                        variant="gradient"
                        size="medium"
                        sx={{ fontSize: "12px", height: "40px" }}
                      >
                        Send Report
                      </MDButton>
                      <MDAvatar bgColor="success" size="xl" shadow="md" alt="Customer Logo" />
                    </MDBox>
                  </MDBox>
                </MDBox>

                <MDBox mb={2}>
                  <MDTypography variant="h6">Email:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {salesRep?.email || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Location:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {salesRep?.location ? formatLocation(salesRep?.location) : "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Phone:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {salesRep?.contact || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Top Account:</MDTypography>
                  <MDTypography
                    variant="body2"
                    fontWeight="light"
                    sx={{
                      cursor: "pointer",
                    }}
                    onClick={() => handleCustomerClick(salesRep?.customerId)}
                  >
                    {salesRep?.customerName || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6"># of Accounts:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {salesRep?.count || "Not Available"}
                  </MDTypography>
                </MDBox>
              </MDBox>

              <MDBox>
                <MDBox>
                  <MDButton variant="gradient" color="success" onClick={addingLocation}>
                    {salesRep?.location && formatLocation(salesRep?.location)
                      ? "Update Location"
                      : "Add Location"}
                  </MDButton>
                </MDBox>
                <MDBox>
                  {isAdding && (
                    <Formik
                      initialValues={initialValues}
                      validationSchema={validationSchema}
                      onSubmit={handleSaveLocation}
                    >
                      {({ isSubmitting }) => (
                        <Form>
                          <MDBox mb={2}>
                            <Field name="mailingAddress">
                              {({ field, form }) => (
                                <GooglePlacesAutocomplete
                                  value={field.value}
                                  onChange={field.onChange(field.name)}
                                  onPlaceSelected={(place) =>
                                    handlePlaceSelected(place, form.setFieldValue)
                                  }
                                  label="Address"
                                />
                              )}
                            </Field>
                            <ErrorMessage
                              name="mailingAddress"
                              component="h6"
                              style={{ color: "red" }}
                            />
                          </MDBox>
                          <MDBox
                            mt={4}
                            mb={1}
                            display="flex"
                            flexDirection="column"
                            justifyContent="center"
                            alignItems="flex-end"
                          >
                            <MDButton
                              type="submit"
                              variant="gradient"
                              color="success"
                              disabled={isSubmitting}
                            >
                              Save
                            </MDButton>
                          </MDBox>
                        </Form>
                      )}
                    </Formik>
                  )}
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
          id: salesRep?.id,
          email: salesRep?.email || "",
          name: salesRep?.userName || "",
        }}
      />
    </>
  );
};

export default SalesRepProfile;
