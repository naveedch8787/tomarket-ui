import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

import { Modal, TextField, Collapse } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const AddProductModal = ({ open, handleClose, handleSubmit }) => {
  const validationSchema = Yup.object({
    productName: Yup.string()
      .required("Product Name is required")
      .min(3, "Product Name must be at least 3 characters")
      .max(50, "Product Name cannot exceed 50 characters"),
  });

  const initialValues = {
    productName: "",
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Collapse in={true} timeout="auto" unmountOnExit>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={(values, { resetForm }) => {
            handleSubmit(values.productName);
            resetForm();
          }}
        >
          {({ isSubmitting }) => (
            <Form>
              <MDBox mb={2} sx={style}>
                <MDBox mb={4.5}>
                  <MDTypography variant="h5" gutterBottom>
                    Add Parent Product
                  </MDTypography>
                </MDBox>
                <Field name="productName">
                  {({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Product Name"
                      variant="outlined"
                      size="small"
                      sx={{ backgroundColor: "#fff" }}
                    />
                  )}
                </Field>
                <ErrorMessage name="productName" component="h6" style={{ color: "red" }} />
                <MDBox mt={4} mb={1} display="flex" justifyContent="flex-end">
                  <MDButton
                    type="submit"
                    variant="gradient"
                    color="success"
                    disabled={isSubmitting}
                  >
                    Save
                  </MDButton>
                  <MDButton
                    onClick={handleClose}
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

export default AddProductModal;
