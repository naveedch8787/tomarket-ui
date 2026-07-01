import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";

import Dropdown from "components/Dropdown";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import { TextField, Collapse, Modal } from "@mui/material";

import apiClient from "api-client";
import { SALES_UNIT, PRODUCT_SALE_UNITS, PRODUCTS } from "api-client/endpoints";
import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const AddInventoryModal = ({ productId, onAddInventory, onCancel, onClose, onOpen }) => {
  const [salesUnit, setSalesUnit] = useState([]);
  const [selectedSaleUnit, setSelectedSaleUnit] = useState();
  const [selectedPackSize, setSelectedPackSize] = useState();
  const [packSizeOptions, setPackSizeOptions] = useState([]);

  const validationSchema = Yup.object({
    saleUnitId: Yup.string().required("Sale Unit is required"),
    quantity: Yup.number().required("Quantity is required").positive("Quantity must be positive"),
    price: Yup.number().nullable().optional().positive("price must be positive"),
    parValue: Yup.number().nullable().optional().min(0, "Par value cannot be negative"),
  });

  const initialValues = {
    saleUnitId: "",
    quantity: 0,
    price: "",
    parValue: 0,
  };

  useEffect(() => {
    fetchSalesUnit();
    fetchProductPackSize();
  }, []);

  const fetchSalesUnit = async () => {
    try {
      const { data } = await apiClient.get(SALES_UNIT);
      const saleUnitsWithAbbreviations = data?.map((salesUnit) => ({
        ...salesUnit,
        name: `${salesUnit?.name} (${salesUnit?.abbreviation})`,
      }));
      setSalesUnit(saleUnitsWithAbbreviations);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchProductPackSize = async () => {
    try {
      const { data } = await apiClient.get(PRODUCTS + `/${productId}/pack-size`);
      if (!data || data?.length === 0) {
        setPackSizeOptions([]);
      } else {
        const formatted = Array.isArray(data)
          ? data.map((pack, index) => ({
              id: pack?.id || index,
              name: pack?.name || "",
            }))
          : [
              {
                id: data?.id || "pack",
                name: data || "",
              },
            ];
        setPackSizeOptions(formatted);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleSaveInventory = async (values, { setSubmitting }) => {
    try {
      const payload = {
        productId: Number(productId),
        saleUnitId: selectedSaleUnit?.id,
        parValue: values?.parValue !== "" && values?.parValue !== null ? values?.parValue : 0,
        price: values?.price !== "" ? values?.price : null,
        quantity: values?.quantity,
      };
      await apiClient.post(PRODUCT_SALE_UNITS, payload);
      toast.success("Inventory added successfully!");
      onClose();
      onAddInventory();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={onOpen}
      onClose={onClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Collapse in={true} timeout="auto" unmountOnExit>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSaveInventory}
        >
          {({ isSubmitting, setFieldValue, errors, touched, isValid }) => (
            <Form>
              <MDBox mb={2} sx={style}>
                <MDBox mb={4.5}>
                  <MDTypography variant="h5" gutterBottom>
                    Add Inventory
                  </MDTypography>
                </MDBox>
                <MDBox display="flex" alignItems="center" justifyContent="space-between">
                  <MDBox mr={2}>
                    <Dropdown
                      options={salesUnit}
                      onChange={(selected) => {
                        setFieldValue("saleUnitId", selected?.id);
                        setSelectedSaleUnit(selected);
                      }}
                      value={selectedSaleUnit?.id}
                      placeholder="Select Sale Unit"
                      defaultPlaceholder={true}
                    />
                    {errors?.saleUnitId && touched?.saleUnitId && (
                      <MDTypography variant="caption" color="error" fontWeight="bold">
                        {errors?.saleUnitId}
                      </MDTypography>
                    )}
                  </MDBox>
                  <MDBox display="flex" gap={2} flex="1" justifyContent="flex-end">
                    <Field name="parValue">
                      {({ field }) => (
                        <MDBox
                          display="flex"
                          flexDirection="column"
                          alignItems="flex-start"
                          width="150px"
                        >
                          <TextField
                            {...field}
                            type="number"
                            label="Par Value"
                            variant="outlined"
                            size="small"
                            sx={{ backgroundColor: "#fff", minWidth: "150px" }}
                          />
                          <ErrorMessage name="parValue" component="h6">
                            {(msg) => (
                              <MDTypography variant="caption" color="error" fontWeight="bold">
                                {msg}
                              </MDTypography>
                            )}
                          </ErrorMessage>
                        </MDBox>
                      )}
                    </Field>
                    <Field name="quantity">
                      {({ field }) => (
                        <MDBox
                          display="flex"
                          flexDirection="column"
                          alignItems="flex-start"
                          width="150px"
                        >
                          <TextField
                            {...field}
                            type="number"
                            label="Quantity"
                            variant="outlined"
                            size="small"
                            sx={{ backgroundColor: "#fff", minWidth: "150px" }}
                          />
                          <ErrorMessage name="quantity">
                            {(msg) => (
                              <MDTypography variant="caption" color="error" fontWeight="bold">
                                {msg}
                              </MDTypography>
                            )}
                          </ErrorMessage>
                        </MDBox>
                      )}
                    </Field>

                    <Field name="price">
                      {({ field }) => (
                        <MDBox
                          display="flex"
                          flexDirection="column"
                          alignItems="flex-start"
                          width="150px"
                        >
                          <TextField
                            {...field}
                            type="number"
                            label="Price"
                            variant="outlined"
                            size="small"
                            sx={{ backgroundColor: "#fff", minWidth: "150px" }}
                          />
                          <ErrorMessage name="price">
                            {(msg) => (
                              <MDTypography variant="caption" color="error" fontWeight="bold">
                                {msg}
                              </MDTypography>
                            )}
                          </ErrorMessage>
                        </MDBox>
                      )}
                    </Field>
                  </MDBox>
                </MDBox>
                <MDBox
                  mt={4}
                  mb={1}
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <MDBox>
                    <Dropdown
                      options={packSizeOptions}
                      onChange={(selected) => {
                        setFieldValue("packSize", selected?.name);
                        setSelectedPackSize(selected?.name);
                      }}
                      value={selectedPackSize}
                      placeholder="Select Pack Size"
                      defaultPlaceholder={true}
                    />
                  </MDBox>

                  <MDBox display="flex" gap={2}>
                    <MDButton
                      type="submit"
                      variant="gradient"
                      color="success"
                      disabled={isSubmitting || !isValid}
                    >
                      Save
                    </MDButton>
                    <MDButton onClick={onCancel} variant="contained" color="error">
                      Cancel
                    </MDButton>
                  </MDBox>
                </MDBox>
              </MDBox>
            </Form>
          )}
        </Formik>
      </Collapse>
    </Modal>
  );
};

export default AddInventoryModal;
