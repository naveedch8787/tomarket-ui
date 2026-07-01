import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";

import { Grid, Card, CardContent, Tooltip } from "@mui/material";

import apiClient from "api-client";
import { useUser } from "context/userContext";
import GooglePlacesAutocomplete from "google/GooglePlacesAutocomplete";

import MDBox from "components/MDBox";
import MDAvatar from "components/MDAvatar";
import MDTypography from "components/MDTypography";
import { getLocationObject, formatLocation, normalizeDate, customerLabelsIcons } from "helper";
import { LOCATION_BUYERS, BUYERS } from "api-client/endpoints";
import MDButton from "components/MDButton";
import { useFunText } from "hooks/useFunText";
import { useLoader } from "context/loaderContext";

const CustomerProfile = () => {
  const { id } = useParams();
  const { getFunText } = useFunText();
  const { setBreadcrumbEntity, clearBreadcrumbEntity, getDistributorId } = useUser();
  const { showLoader } = useLoader();
  const navigate = useNavigate();

  const distributorId = getDistributorId();

  const validationSchema = Yup.object({
    mailingAddress: Yup.string().required("Mailing Address is required"),
  });

  const [customer, setCustomer] = useState({
    displayName: "",
    email: "",
    description: "",
    businessType: "",
    socialLinks: "",
    dateCreated: "",
    customerLabel: null,
    location: {
      city: "",
      country: "",
      line1: "",
      postalCode: "",
      lat: "",
      long: "",
      countrySubDivisionCode: "",
    },
  });
  const [locationData, setLocationData] = useState(customer.location);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        showLoader(true);
        const { data } = await apiClient.get(BUYERS + `/${id}`);
        const { displayName, email, location, createdAt: dateCreated, customerLabel } = data;
        setCustomer({
          displayName,
          email,
          customerLabel,
          dateCreated,
          location: {
            city: location?.city || "",
            country: location?.country || "",
            line1: location?.line1 || "",
            postalCode: location?.postalCode || "",
            lat: location?.lat || "",
            long: location?.long || "",
            countrySubDivisionCode: location?.countrySubDivisionCode || "",
          },
        });

        if (data?.id && data?.displayName) {
          setBreadcrumbEntity(data.id, data.displayName);
        }
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      } finally {
        showLoader(false);
      }
      return () => {
        clearBreadcrumbEntity();
      };
    };

    if (id) {
      fetchCustomer();
      fetchTopSalesRep();
    }
  }, [id, clearBreadcrumbEntity]);

  const fetchTopSalesRep = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(
        `distributors/${distributorId}/top-sales-rep/customer/${id}`
      );
      setCustomer((prev) => ({
        ...prev,
        topSalesRep: {
          salesRepId: data?.salesRepId,
          repName: data?.repName,
        },
      }));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSaveLocation = async (values, { setSubmitting }) => {
    try {
      await apiClient.patch(LOCATION_BUYERS + `/${id}`, locationData);
      setCustomer((prev) => ({ ...prev, location: locationData }));
      let Message =
        customer?.location && formatLocation(customer?.location)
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

  const handlePlaceSelected = (place, setFieldValue) => {
    const location = getLocationObject(place);
    setLocationData(location);
    setFieldValue("mailingAddress", formatLocation(location));
  };

  const addingLocation = () => setIsAdding(true);

  const initialValues = {
    mailingAddress: customer?.location ? formatLocation(customer?.location) : "",
  };

  return (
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
              <MDBox display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <MDTypography variant="h4" gutterBottom>
                  {customer?.displayName || "Not Available"}
                  {customer?.customerLabel !== null && (
                    <Tooltip title={customerLabelsIcons[customer?.customerLabel]?.label || "N/A"}>
                      <span style={{ marginLeft: "2px" }}>
                        {customerLabelsIcons[customer?.customerLabel]?.icon}
                      </span>
                    </Tooltip>
                  )}
                </MDTypography>
                <MDAvatar bgColor="success" size="xl" shadow="md" alt="Customer Logo" />
              </MDBox>
              <MDBox mb={2}>
                <MDTypography variant="body2" fontWeight="light">
                  {customer?.description || "No Description Available"}
                </MDTypography>
              </MDBox>
              <MDBox mb={2}>
                <MDTypography variant="h6" mt={3}>
                  Business Type:
                </MDTypography>
                <MDTypography fontWeight="light" variant="body2">
                  {customer?.businessType || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Display Name:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {customer?.displayName || "Not Available"}
                </MDTypography>

                <MDTypography variant="h6">Top Sales Rep:</MDTypography>
                <MDTypography
                  variant="body2"
                  fontWeight="light"
                  onClick={() => {
                    if (customer?.topSalesRep?.salesRepId) {
                      navigate(`/sales-rep/${customer.topSalesRep.salesRepId}`);
                    } else {
                      navigate(`/sales-rep`);
                    }
                  }}
                >
                  {customer?.topSalesRep?.repName || "Unassigned"}
                </MDTypography>

                <MDTypography variant="h6">Email:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {customer?.email || "Not Available"}
                </MDTypography>

                <MDTypography variant="h6">Location:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {customer?.location ? formatLocation(customer?.location) : "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Social Links:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {customer?.socialLinks || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Date Created:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {normalizeDate(customer?.dateCreated)}
                </MDTypography>
              </MDBox>
            </MDBox>
            <MDBox>
              <MDBox>
                <MDButton variant="gradient" color="success" onClick={addingLocation}>
                  {customer?.location && formatLocation(customer?.location)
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
  );
};

export default CustomerProfile;
