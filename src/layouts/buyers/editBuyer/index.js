import { useState, useEffect } from "react";
import { Formik, Field, Form, ErrorMessage } from "formik";
import { useParams, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent, Grid, Divider } from "@mui/material";

import MDBox from "components/MDBox";
import MDAvatar from "components/MDAvatar";
import MDButton from "components/MDButton";
import MentionsInputField from "muiComponents/Mentions";
import MDTypography from "components/MDTypography";
import DataTable from "muiComponents/Tables/DataTable";
import GooglePlacesAutocomplete from "google/GooglePlacesAutocomplete";
import {
  getLocationObject,
  formatLocation,
  normalizeDate,
  Pagination,
  extractMentionIds,
  UserRole,
  defaultTimeFrame,
} from "helper";
import { customersOrderHistoryTableData } from "../components/table/customerOrderHistoryTable";
import { customersProductsOrderedTableData } from "../components/table/customerProductsOrderedTable";
import { useUser } from "context/userContext";
import useColumnClick from "hooks/useColumnClick";
import apiClient from "api-client";
import { NOTES, BUYERS, LOCATION_BUYERS, BRAND_CUSTOMERS } from "api-client/endpoints";
import { useFunText } from "hooks/useFunText";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const EditBuyer = () => {
  const { id } = useParams();
  const { getFunText } = useFunText();

  const validationSchema = Yup.object({
    mailingAddress: Yup.string().required("Mailing Address is required"),
  });

  const {
    user: {
      isImpersonating,
      isSuperAdmin,
      user: { role },
    },
    getBrandId,
    setBreadcrumbEntity,
    clearBreadcrumbEntity,
  } = useUser();
  const { showLoader } = useLoader();

  const [buyer, setBuyer] = useState({
    displayName: "",
    email: "",
    description: "",
    businessType: "",
    socialLinks: "",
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

  const [orderHistory, setOrderHistory] = useState({ columns: [], rows: [] });
  const [productsOrdered, setProductsOrdered] = useState({ columns: [], rows: [] });
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [orderMeta, setOrderMeta] = useState({});
  const [productMeta, setProductMeta] = useState({});
  const [locationData, setLocationData] = useState(buyer.location);

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);
  const [orderEntriesPerPage, setOrderEntriesPerPage] = useState(defaultEntries);
  const [productDateRange, setProductDateRange] = useState(defaultDateRange);
  const [dateRange, setDateRange] = useState(defaultDateRange);

  const [salesReps, setSalesReps] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [orderedProductsSortBy, setOrderedProductsSortBy] = useState(null);
  const [orderedProductsSortOrder, setOrderedProductsSortOrder] = useState(null);
  const [orderHistorySubTable, setOrderHistorySubTable] = useState({ subColumns: [], subRows: [] });

  const { columnRedirects, handleColumnClick } = useColumnClick();
  const navigate = useNavigate();

  const brandId = getBrandId();

  useEffect(() => {
    fetchBuyer();
    if (!isSuperAdmin || (isSuperAdmin && isImpersonating)) {
      fetchNotes();
      fetchSalesReps();
      fetchTopDistributorsByBrand();
    }
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id]);

  useEffect(() => {
    fetchBuyerProductsOrdered();
  }, [id, entriesPerPage, productDateRange, orderedProductsSortBy, orderedProductsSortOrder]);

  useEffect(() => {
    fetchBuyerOrderHistory();
  }, [id, orderEntriesPerPage, dateRange, sortBy, sortOrder]);

  useEffect(() => {
    setLocationData(buyer.location);
  }, [buyer.location]);

  const fetchBuyer = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(BUYERS + `/${id}`);
      const { displayName, email, location, createdAt } = data;
      setBuyer({
        displayName: displayName || "",
        email: email || "",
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

  const fetchTopDistributorsByBrand = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`brands/${brandId}/top-distributors/${id}`);
      setBuyer((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchBuyerOrderHistory = async (
    page = Pagination.DefaultPage,
    limit = orderEntriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`${BRAND_CUSTOMERS}/${id}/order-history`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...(!(isSuperAdmin && !isImpersonating) ? { ...dateRange } : {}),
      });
      setOrderHistory(customersOrderHistoryTableData(data, role === UserRole.BrandAdmin));
      setOrderMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchSubRowsForOrderHistory = async (rowData) => {
    try {
      showLoader(true);
      const productId = rowData?.productId;
      const { data } = await apiClient.get(
        `brands/${brandId}/product-stats/${id}/product/${productId}`,
        {
          ...dateRange,
        }
      );

      const { subColumns, subRows } = customersOrderHistoryTableData();
      const formattedSubRows = subRows(data);
      setOrderHistorySubTable({ subColumns, subRows: formattedSubRows });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch product stats for customer ${id}:`, error);
      return [];
    } finally {
      showLoader(false);
    }
  };

  const fetchBuyerProductsOrdered = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`brands/${brandId}/customers/${id}/products`, {
        page,
        limit,
        ...(orderedProductsSortBy ? { sortBy: orderedProductsSortBy } : {}),
        ...(orderedProductsSortOrder ? { sortOrder: orderedProductsSortOrder } : {}),
        ...(!(isSuperAdmin && !isImpersonating) ? productDateRange : {}),
      });
      setProductsOrdered(customersProductsOrderedTableData(data));
      setProductMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchNotes = async () => {
    try {
      const { data } = await apiClient.get(NOTES + `/${id}`);
      setNotes(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchSalesReps = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`buyers/${id}/sales-reps`);
      setSalesReps(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleNoteChange = (e) => setNote(e.target.value);

  const handleSaveNote = async () => {
    try {
      const mentionedUserIds = extractMentionIds(note);
      await apiClient.post(NOTES, {
        content: note.replace(/@\[([^\]]+)\]\([^)]+\)/g, "@$1"),
        buyerId: Number(id),
        userIds: mentionedUserIds?.length > 0 ? mentionedUserIds : null,
      });
      toast.success("Note added successfully");
      setNote("");
      fetchNotes();
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Failed to save note");
    }
  };

  const notesColumns = [
    { Header: "Content", accessor: "content", align: "left" },
    { Header: "Created At", accessor: "createdAt", align: "left" },
  ];

  const notesRows = notes?.map((note) => ({
    content: note.content,
    createdAt: normalizeDate(note.createdAt),
  }));

  const handlePlaceSelected = (place, setFieldValue) => {
    const location = getLocationObject(place);
    setLocationData(location);
    setFieldValue("mailingAddress", formatLocation(location));
  };

  const handleSaveLocation = async (values, { setSubmitting }) => {
    try {
      await apiClient.patch(LOCATION_BUYERS + `/${id}`, locationData);
      setBuyer((prev) => ({ ...prev, location: locationData }));
      let Message =
        buyer?.location && formatLocation(buyer?.location)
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
    mailingAddress: buyer?.location ? formatLocation(buyer?.location) : "",
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBuyerOrderHistory();
  };

  const debounceFetchBuyerOrderHistory = useAsyncDebounce(() => {
    fetchBuyerOrderHistory();
  }, 300);

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  const handleOrderedProductsSortChange = (columnId, sortDirection) => {
    setOrderedProductsSortBy(columnId);
    setOrderedProductsSortOrder(sortDirection);
  };

  const handleRowClick = (row) =>
    row?.id ? navigate(`/products/${row?.id}`) : navigate(`/products`);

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
                    {buyer?.displayName || "Not Available"}
                  </MDTypography>
                  <MDAvatar bgColor="success" size="xl" shadow="md" alt="Buyer Logo" />
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="body2" fontWeight="light">
                    {buyer.description || "No Description Available"}
                  </MDTypography>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="h6" mt={3}>
                    Business Type:
                  </MDTypography>
                  <MDTypography fontWeight="light" variant="body2">
                    {buyer?.businessType || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Display Name:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {buyer?.displayName || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Top Distributor:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {buyer?.topDistributor?.distributorName || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Top Sales Rep:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {buyer?.topSalesRep?.repName || "Unassigned"}
                  </MDTypography>
                  <MDTypography variant="h6">Location:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {buyer?.location ? formatLocation(buyer?.location) : "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Social Links:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {buyer?.socialLinks || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Date Created:</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {normalizeDate(buyer?.dateCreated)}
                  </MDTypography>
                </MDBox>
              </MDBox>
              <MDBox>
                <MDBox>
                  <MDButton variant="gradient" color="success" onClick={addingLocation}>
                    {buyer?.location && formatLocation(buyer?.location)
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
      <Card sx={{ mt: 4 }}>
        <CardContent sx={{ display: "flex", flexDirection: "column" }}>
          <PaginatedDataTableWithAccordion
            name="History"
            table={orderHistory}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setOrderEntriesPerPage(value)}
            fetchData={fetchBuyerOrderHistory}
            meta={orderMeta}
            canSearch
            onSearch={handleSearchChange}
            onSortChange={handleSortChange}
            {...(!(isSuperAdmin && !isImpersonating)
              ? {
                  canDateFilter: true,
                  onChangeDateFilter: setDateRange,
                  dateRangeValue: dateRange,
                }
              : {})}
            hasSubTable
            subColumns={orderHistorySubTable?.subColumns}
            fetchSubRows={fetchSubRowsForOrderHistory}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
          />
        </CardContent>
      </Card>
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <PaginatedDataTableWithAccordion
            name="Products Ordered"
            table={productsOrdered}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onSortChange={handleOrderedProductsSortChange}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            fetchData={fetchBuyerProductsOrdered}
            meta={productMeta}
            onRowClick={handleRowClick}
            {...(!(isSuperAdmin && !isImpersonating)
              ? {
                  canDateFilter: true,
                  onChangeDateFilter: setProductDateRange,
                  dateRangeValue: productDateRange,
                }
              : {})}
          />
        </CardContent>
      </Card>
      {!(isSuperAdmin && !isImpersonating) && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <MDTypography variant="h4" gutterBottom>
              Notes
            </MDTypography>
            <DataTable
              table={{ columns: notesColumns, rows: notesRows }}
              showTotalEntries={false}
              isSorted={false}
              noEndBorder
              showCheckbox={false}
              entriesPerPage={false}
              sx={{ overflowX: "auto" }}
            />
            <Divider sx={{ my: 4 }} />

            <MDTypography variant="h4" gutterBottom>
              Add Note
            </MDTypography>

            <MentionsInputField
              value={note}
              onChange={setNote}
              placeholder="Enter note here and use @ to mention sales rep..."
              data={salesReps}
              trigger="@"
            />

            <MDBox mt={1}>
              <MDButton
                variant="contained"
                color="success"
                onClick={handleSaveNote}
                disabled={!note.trim()}
              >
                Save Note
              </MDButton>
            </MDBox>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default EditBuyer;
