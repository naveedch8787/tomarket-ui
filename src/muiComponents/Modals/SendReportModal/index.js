import { Formik, Field, Form } from "formik";
import * as Yup from "yup";

import { TextField, Collapse, Modal } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const SendReportModal = ({ isOpen, onClose, onSend, isLoading = false, initialValues = {} }) => {
  const validationSchema = Yup.object({
    name: Yup.string().trim().required("Name is required"),
    email: Yup.string().email("Invalid email format").required("Email is required"),
  });

  const defaultValues = {
    name: "",
    email: "",
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      await onSend(values);
      resetForm();
      onClose();
    } catch (error) {
      console.error("Error sending report:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="send-report-modal-title"
      aria-describedby="send-report-modal-description"
    >
      <Collapse in={true} timeout="auto" unmountOnExit>
        <Formik
          initialValues={{ ...defaultValues, ...initialValues }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, values, errors, touched, isValid }) => {
            const isFormValid = isValid && values.name.trim() && values.email.trim();

            return (
              <Form>
                <MDBox mb={2} sx={style}>
                  <MDBox mb={4.5}>
                    <MDTypography variant="h5" gutterBottom id="send-report-modal-title">
                      Send Report
                    </MDTypography>
                  </MDBox>

                  <MDBox mb={3}>
                    <Field name="name">
                      {({ field }) => (
                        <TextField
                          {...field}
                          onBlur={field.onBlur}
                          fullWidth
                          label="Name *"
                          variant="outlined"
                          size="small"
                          sx={{ backgroundColor: "#fff" }}
                          error={touched.name && !!errors.name}
                          helperText={touched.name && errors.name}
                        />
                      )}
                    </Field>
                  </MDBox>

                  <MDBox mb={3}>
                    <Field name="email">
                      {({ field }) => (
                        <TextField
                          {...field}
                          onBlur={field.onBlur}
                          fullWidth
                          label="Email *"
                          variant="outlined"
                          size="small"
                          type="email"
                          sx={{ backgroundColor: "#fff" }}
                          error={touched.email && !!errors.email}
                          helperText={touched.email && errors.email}
                        />
                      )}
                    </Field>
                  </MDBox>

                  <MDBox mt={4} mb={1} display="flex" justifyContent="flex-end">
                    <MDButton
                      type="submit"
                      variant="gradient"
                      color="success"
                      disabled={!isFormValid || isSubmitting || isLoading}
                    >
                      {isSubmitting || isLoading ? "Sending..." : "Send"}
                    </MDButton>
                    <MDButton
                      onClick={onClose}
                      variant="contained"
                      color="error"
                      style={{ marginLeft: "8px" }}
                      disabled={isSubmitting || isLoading}
                    >
                      Cancel
                    </MDButton>
                  </MDBox>
                </MDBox>
              </Form>
            );
          }}
        </Formik>
      </Collapse>
    </Modal>
  );
};

export default SendReportModal;
