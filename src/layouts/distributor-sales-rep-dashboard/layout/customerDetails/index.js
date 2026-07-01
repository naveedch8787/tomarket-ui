import { useState, useEffect } from "react";
import { Formik, Field, Form, ErrorMessage } from "formik";
import { useParams, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent, Grid, Tooltip } from "@mui/material";

import MDBox from "components/MDBox";
import MDAvatar from "components/MDAvatar";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import CustomerSpiderChartCard from "layouts/distributor-sales-rep-dashboard/components/customerSpiderChartCard";
import { orderHistoryTable } from "../../../distributor-dashboard/data/tables/orderHistoryTable/orderHistoryTable";
import GooglePlacesAutocomplete from "google/GooglePlacesAutocomplete";
import {
  getLocationObject,
  formatLocation,
  Pagination,
  handleSorting,
  normalizeDate,
  defaultTimeFrame,
  customerLabelsIcons,
} from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { BUYERS, LOCATION_BUYERS } from "api-client/endpoints";
import { useFunText } from "hooks/useFunText";
import CustomerNotes from "layouts/distributor-sales-rep-dashboard/components/customerNotes";
import SalesRepCustomerSpikesAndFalloffs from "layouts/distributor-sales-rep-dashboard/components/customerSpikesAndFallOffs";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import CustomerBackOrders from "../customers/backOrders";
import { useLoader } from "context/loaderContext";
import FalloffSpikeLineChart from "layouts/distributor-dashboard/components/FalloffSpikeLineChart";

const SalesRepCustomerDetails = () => {
  const { id } = useParams();
  const { getFunText } = useFunText();
  const { showLoader } = useLoader();

  const validationSchema = Yup.object({
    mailingAddress: Yup.string().required("Mailing Address is required"),
  });

  const { setBreadcrumbEntity, clearBreadcrumbEntity, getUserId } = useUser();
  const salesRepId = getUserId();
  const navigate = useNavigate();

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
  const [isAdding, setIsAdding] = useState(false);
  const [orderHistory, setOrderHistory] = useState({ columns: [], rows: [] });
  const [orderMeta, setOrderMeta] = useState({});
  const [locationData, setLocationData] = useState(customer.location);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  useEffect(() => {
    fetchBuyer();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id]);

  useEffect(() => {
    fetchCustomerOrderHistory();
  }, [id, entriesPerPage, dateRange, sortBy, sortOrder]);

  useEffect(() => {
    setLocationData(customer.location);
  }, [customer.location]);

  const fetchBuyer = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(BUYERS + `/${id}`);
      const { displayName, email, location, createdAt, customerLabel } = data;
      setCustomer({
        displayName: displayName || "",
        email: email || "",
        customerLabel: customerLabel,
        dateCreated: createdAt,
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
  };

  const fetchCustomerOrderHistory = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`sales-rep/customers/${id}/order-history`, {
        page,
        limit,
        sortBy,
        sortOrder,
        ...(searchValue ? { search: searchValue } : ""),
        ...dateRange,
      });

      setOrderHistory(orderHistoryTable(data));
      setOrderMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopCustomersByProduct = async (rowData, expandedColumnName) => {
    try {
      showLoader(true);

      const productId = rowData?.productId;
      const { data } = await apiClient.get(
        `products/${productId}/top-customers/salesRep/${salesRepId}`
      );

      return data || [];
    } catch (error) {
      console.error(`Failed to fetch top customers for product: `, error);
    } finally {
      showLoader(false);
    }
  };

  const handlePlaceSelected = (place, setFieldValue) => {
    const location = getLocationObject(place);
    setLocationData(location);
    setFieldValue("mailingAddress", formatLocation(location));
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

  const addingLocation = () => setIsAdding(true);

  const initialValues = {
    mailingAddress: customer?.location ? formatLocation(customer?.location) : "",
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchCustomerOrderHistory();
  };

  const handleRowClick = (row) =>
    row?.id ? navigate(`/products/${row?.id}`) : navigate(`/products`);

  const debounceFetchCustomerOrderHistory = useAsyncDebounce(() => {
    fetchCustomerOrderHistory();
  }, 300);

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
                    {customer?.displayName || "Not Available"}
                    {customer?.customerLabel !== null && (
                      <Tooltip title={customerLabelsIcons[customer?.customerLabel]?.label || "N/A"}>
                        <span style={{ marginLeft: "2px" }}>
                          {customerLabelsIcons[customer?.customerLabel]?.icon}
                        </span>
                      </Tooltip>
                    )}
                  </MDTypography>
                  <MDAvatar bgColor="success" size="xl" shadow="md" alt="Buyer Logo" />
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="body2" fontWeight="light">
                    {customer.description || "No Description Available"}
                  </MDTypography>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="h6" mt={3}>
                    Business Type:
                  </MDTypography>
                  <MDTypography fontWeight="light" variant="body2">
                    {customer.businessType || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Display Name:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {customer.displayName || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Email:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {customer.email || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Location:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {customer.location ? formatLocation(customer?.location) : "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Social Links:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {customer.socialLinks || "Not Available"}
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
      <FalloffSpikeLineChart isSalesRep mode="weekly" />
      <FalloffSpikeLineChart isSalesRep mode="monthly" />
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <PaginatedDataTableWithAccordion
            name="Order History"
            table={orderHistory}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            fetchData={fetchCustomerOrderHistory}
            meta={orderMeta}
            canSearch
            onSearch={handleSearchChange}
            onSortChange={handleSortChange}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
            onRowClick={handleRowClick}
            fetchSubRows={fetchTopCustomersByProduct}
          />
        </CardContent>
      </Card>

      <CustomerBackOrders />

      <SalesRepCustomerSpikesAndFalloffs />

      <CustomerNotes />

      <Card sx={{ mt: 4 }}>
        <CustomerSpiderChartCard />
      </Card>
    </>
  );
};

export default SalesRepCustomerDetails;
