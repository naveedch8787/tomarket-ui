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
import { SALES_UNIT, PRODUCT_SALE_UNITS } from "api-client/endpoints";
import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const EditInventoryModal = ({ selectedInventory, onUpdate, onCancel, onClose, onOpen }) => {
  const [salesUnit, setSalesUnit] = useState([]);

  const validationSchema = Yup.object({
    quantity: Yup.number().required("Quantity is required").positive("Quantity must be positive"),
    price: Yup.number().nullable().optional().positive("Price must be positive"),
    parValue: Yup.number().nullable().optional().min(0, "Par value cannot be negative"),
    saleUnitId: Yup.string().required("Sale Unit is required"),
  });

  const initialValues = {
    quantity: selectedInventory?.quantity || 0,
    price: Number(selectedInventory?.price) || "",
    parValue: selectedInventory?.parValue || 0,
    saleUnitId: selectedInventory?.salesUnit?.id || 0,
  };

  useEffect(() => {
    fetchSalesUnit();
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

  const handleUpdateInventory = async (values, { setSubmitting }) => {
    try {
      const payload = {
        inventoryId: selectedInventory?.id,
        saleUnitId: values?.saleUnitId,
        price: values?.price !== "" ? values?.price : null,
        quantity: values?.quantity,
        parValue: values?.parValue !== "" && values?.parValue !== null ? values?.parValue : 0,
      };
      await apiClient.patch(PRODUCT_SALE_UNITS + `/${selectedInventory?.id}`, payload);
      toast.success("Inventory updated successfully!");
      onClose();
      onUpdate();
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
      <Collapse in={onOpen} timeout="auto" unmountOnExit>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleUpdateInventory}
          enableReinitialize
        >
          {({ isSubmitting, setFieldValue, values, isValid }) => (
            <Form>
              <MDBox mb={2} sx={{ ...style, width: "400px", maxWidth: "90%" }}>
                <MDBox mb={4.5}>
                  <MDTypography variant="h5" gutterBottom>
                    Edit Inventory
                  </MDTypography>
                </MDBox>
                <MDBox display="flex" alignItems="center" justifyContent="space-between">
                  <MDBox mr={2}>
                    <Dropdown
                      options={salesUnit}
                      onChange={(selected) => {
                        setFieldValue("saleUnitId", selected?.id);
                      }}
                      selected={values?.saleUnitId}
                      placeholder="Select Sale Unit"
                      defaultPlaceholder={true}
                    />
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
                          <ErrorMessage name="parValue">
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
                <MDBox mt={4} mb={1} display="flex" justifyContent="flex-end">
                  <MDButton
                    type="submit"
                    variant="gradient"
                    color="success"
                    disabled={isSubmitting || !isValid}
                  >
                    Save
                  </MDButton>
                  <MDButton
                    onClick={onCancel}
                    variant="contained"
                    color="error"
                    style={{ marginLeft: "8px" }}
                  >
                    Cancel
                  </MDButton>
                </MDBox>
              </MDBox>
            </Form>
          )}
        </Formik>
      </Collapse>
    </Modal>
  );
};

export default EditInventoryModal;
