import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";

import { TextField, Collapse, Modal } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const EditProductModal = ({ product, onProductSave, onCancel, onClose, onOpen }) => {
  const validationSchema = Yup.object({
    name: Yup.string().required("Product name is required"),
  });

  const initialValues = {
    name: product.displayName || "",
  };

  const handleSave = async (values, { setSubmitting }) => {
    setSubmitting(false);
    onProductSave(values);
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
          onSubmit={handleSave}
        >
          {({ isSubmitting }) => (
            <Form>
              <MDBox mb={2} sx={style}>
                <MDBox mb={4.5}>
                  <MDTypography variant="h5" gutterBottom>
                    Update Product
                  </MDTypography>
                </MDBox>
                <Field name="name">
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
                <ErrorMessage name="name" component="h6" style={{ color: "red" }} />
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

export default EditProductModal;
