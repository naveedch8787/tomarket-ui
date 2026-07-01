import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { TextField, Collapse, Modal, InputAdornment, IconButton } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import { useState } from "react";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { USER_CHANGED_PASSWORD } from "api-client/endpoints";
import apiClient from "api-client";
import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const validationSchema = Yup.object({
  currentPassword: Yup.string().required("Current password is required"),
  newPassword: Yup.string()
    .required("New password is required")
    .min(7, "Password must be at least 7 characters"),
  confirmPassword: Yup.string()
    .required("Please confirm your password")
    .oneOf([Yup.ref("newPassword")], "Passwords must match"),
});

const PasswordChangeModal = ({ isOpen, onClose }) => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const initialValues = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  const handleSave = async (values, { setSubmitting }) => {
    setSubmitting(false);
    try {
      const { data } = await apiClient.post(USER_CHANGED_PASSWORD, values);
      toast.success(data?.message);
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const togglePasswordVisibility = (field) => {
    if (field === "current") {
      setShowCurrentPassword(!showCurrentPassword);
    } else if (field === "new") {
      setShowNewPassword(!showNewPassword);
    } else if (field === "confirm") {
      setShowConfirmPassword(!showConfirmPassword);
    }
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
          onSubmit={handleSave}
        >
          {({ isSubmitting }) => (
            <Form>
              <MDBox mb={2} sx={style}>
                <MDBox mb={4.5}>
                  <MDTypography variant="h5" gutterBottom>
                    Change Password
                  </MDTypography>
                </MDBox>

                <MDBox mb={2}>
                  <Field name="currentPassword">
                    {({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Current Password"
                        variant="outlined"
                        size="small"
                        type={showCurrentPassword ? "text" : "password"}
                        sx={{ backgroundColor: "#fff" }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => togglePasswordVisibility("current")}
                                edge="end"
                              >
                                {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  </Field>
                  <ErrorMessage name="currentPassword" component="h6" style={{ color: "red" }} />
                </MDBox>

                <MDBox mb={2}>
                  <Field name="newPassword">
                    {({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="New Password"
                        variant="outlined"
                        size="small"
                        type={showNewPassword ? "text" : "password"}
                        sx={{ backgroundColor: "#fff" }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => togglePasswordVisibility("new")}
                                edge="end"
                              >
                                {showNewPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  </Field>
                  <ErrorMessage name="newPassword" component="h6" style={{ color: "red" }} />
                </MDBox>

                <MDBox mb={2}>
                  <Field name="confirmPassword">
                    {({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Confirm New Password"
                        variant="outlined"
                        size="small"
                        type={showConfirmPassword ? "text" : "password"}
                        sx={{ backgroundColor: "#fff" }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => togglePasswordVisibility("confirm")}
                                edge="end"
                              >
                                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  </Field>
                  <ErrorMessage name="confirmPassword" component="h6" style={{ color: "red" }} />
                </MDBox>

                <MDBox mt={4} mb={1} display="flex" justifyContent="flex-end">
                  <MDButton type="cancel" onClick={onClose} variant="outlined" color="error">
                    Cancel
                  </MDButton>
                  <MDButton
                    type="submit"
                    variant="gradient"
                    color="success"
                    disabled={isSubmitting}
                    style={{ marginLeft: "8px" }}
                  >
                    Change Password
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

export default PasswordChangeModal;
