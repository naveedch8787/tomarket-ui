import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";

import { TextField, Collapse, Modal, InputAdornment, IconButton } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const DeleteAccountModal = ({ onConfirm, onCancel, isOpen, onClose }) => {
  const validationSchema = Yup.object({
    confirmText: Yup.string()
      .required("Please type DELETE to confirm")
      .matches(/^DELETE$/, "Please type DELETE exactly as shown"),
  });

  const initialValues = {
    confirmText: "",
  };

  const handleConfirm = async (values, { setSubmitting }) => {
    setSubmitting(false);
    onConfirm(values);
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Collapse in={true} timeout="auto" unmountOnExit>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleConfirm}
        >
          {({ isSubmitting }) => (
            <Form>
              <MDBox mb={2} sx={style}>
                <MDBox mb={2}>
                  <MDTypography variant="h5" gutterBottom color="error">
                    Delete Account
                  </MDTypography>
                </MDBox>

                <MDBox mb={4}>
                  <MDTypography variant="body1" color="text">
                    Are you sure you want to delete your account? This action is permanent and
                    cannot be undone. All your data will be permanently removed.
                  </MDTypography>
                </MDBox>

                <MDBox mb={3}>
                  <MDTypography variant="body2" fontWeight="bold" mb={1}>
                    To confirm, please type DELETE in the field below:
                  </MDTypography>
                  <Field name="confirmText">
                    {({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        placeholder="DELETE"
                        variant="outlined"
                        size="small"
                        sx={{ backgroundColor: "#fff" }}
                      />
                    )}
                  </Field>
                  <ErrorMessage name="confirmText" component="h6" style={{ color: "red" }} />
                </MDBox>

                <MDBox mt={4} mb={1} display="flex" justifyContent="flex-end">
                  <MDButton
                    type="cancel"
                    onClick={onCancel}
                    variant="outlined"
                    color="success"
                    style={{ marginRight: "8px" }}
                  >
                    Cancel
                  </MDButton>
                  <MDButton type="submit" variant="contained" color="error" disabled={isSubmitting}>
                    Delete Account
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

export default DeleteAccountModal;
