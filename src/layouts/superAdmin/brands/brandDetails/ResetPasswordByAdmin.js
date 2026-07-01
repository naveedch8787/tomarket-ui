import { useState } from "react";
import { Formik, Form, ErrorMessage, Field } from "formik";
import * as Yup from "yup";

import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";

import { Collapse, Modal, IconButton, InputAdornment } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";
import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  .pac-container {
    z-index: 9999 !important;
  }
`;

export const ResetPasswordByAdmin = ({ open, onUpdatePassword, onCancel, onClose }) => {
  const [hidePassword, setHidePassword] = useState(true);

  const initialValues = {
    password: "",
  };

  const handleEditUser = (values, { setSubmitting }) => {
    setSubmitting(false);
    onUpdatePassword(values.password);
  };

  const handleTogglePasswordVisibility = () => setHidePassword(!hidePassword);

  return (
    <>
      <GlobalStyles />
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Collapse in={true} timeout="auto" unmountOnExit>
          <Formik
            initialValues={initialValues}
            validationSchema={Yup.object({
              password: Yup.string()
                .min(6, "Password must be at least 6 characters")
                .required("Password is required"),
            })}
            onSubmit={handleEditUser}
          >
            {({ isSubmitting }) => (
              <Form>
                <MDBox mb={2} sx={style}>
                  <MDBox mb={4.5}>
                    <MDTypography variant="h5" gutterBottom>
                      Update Password
                    </MDTypography>
                  </MDBox>
                  <MDBox mb={2}>
                    <Field
                      name="password"
                      as={MDInput}
                      type={hidePassword ? "password" : "text"}
                      label="password"
                      fullWidth
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={handleTogglePasswordVisibility} edge="end">
                              {hidePassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <ErrorMessage name="password" component="h6" style={{ color: "red" }} />
                  </MDBox>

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
    </>
  );
};
