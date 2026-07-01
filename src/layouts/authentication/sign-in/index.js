import { useState, useEffect } from "react";
import { Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import * as Yup from "yup";

import { Box, Link, IconButton, InputAdornment } from "@mui/material";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Switch from "@mui/material/Switch";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { useUser } from "context/userContext";
import BasicLayout from "layouts/authentication/components/BasicLayout";

import apiClient from "api-client";
import { AUTH_LOGIN } from "api-client/endpoints";

import { backgroundImage, tomarketLogo } from "assets/assets";

function AutofillWatcher() {
  const { values, setFieldValue } = useFormikContext();

  useEffect(() => {
    const timeout = setTimeout(() => {
      const email = document.querySelector('input[name="userEmail"]')?.value;
      const password = document.querySelector('input[name="password"]')?.value;

      if (email && !values.userEmail) setFieldValue("userEmail", email);
      if (password && !values.password) setFieldValue("password", password);
    }, 300);

    return () => clearTimeout(timeout);
  }, []);

  return null;
}

const SignIn = () => {
  const [rememberMe, setRememberMe] = useState(false);
  const [hidePassword, setHidePassword] = useState(true);
  const { login } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const token = params.get("token");

  const handleSetRememberMe = () => setRememberMe(!rememberMe);

  const handleTogglePasswordVisibility = () => setHidePassword(!hidePassword);

  const handleSignIn = async (values, { setSubmitting }) => {
    try {
      const { data } = await apiClient.post(`${AUTH_LOGIN}${token ? `?token=${token}` : ""}`, {
        email: values.userEmail,
        password: values.password,
      });
      login(data);
      localStorage.setItem("showWelcomeToast", "true");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BasicLayout image={backgroundImage} formType="signin">
      <Card>
        <MDBox
          variant="gradient"
          bgColor="success"
          borderRadius="lg"
          coloredShadow="success"
          mx={2}
          mt={-3}
          p={2}
          mb={1}
          textAlign="center"
        >
          <Grid item xs={12}>
            <Box
              component="img"
              sx={{
                zIndex: 100,
                width: "80%",
                maxWidth: "400px",
                height: "100px",
                objectFit: "contain",
                mt: "10px",
                mb: "auto",
                ml: "auto",
                mr: "auto",
              }}
              src={tomarketLogo}
              alt="Logo"
            />
          </Grid>
        </MDBox>
        <MDBox pt={4} pb={3} px={3}>
          <Formik
            initialValues={{
              userEmail: "",
              password: "",
            }}
            validationSchema={Yup.object({
              userEmail: Yup.string().email("Invalid email format").required("Email is required"),
              password: Yup.string().required("Password is required"),
            })}
            onSubmit={handleSignIn}
          >
            {({ isSubmitting, handleSubmit }) => (
              <Form
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              >
                <AutofillWatcher />

                <MDBox mb={2}>
                  <Field
                    name="userEmail"
                    as={MDInput}
                    type="email"
                    label="Email"
                    fullWidth
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                  <ErrorMessage name="userEmail" component="h6" style={{ color: "red" }} />
                </MDBox>
                <MDBox mb={2}>
                  <Field
                    name="password"
                    as={MDInput}
                    type={hidePassword ? "password" : "text"}
                    label="Password"
                    fullWidth
                    required
                    InputLabelProps={{ shrink: true }}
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
                <MDBox display="flex" justifyContent="space-between" alignItems="center" ml={-1}>
                  <Switch checked={rememberMe} onChange={handleSetRememberMe} />
                  <MDTypography
                    variant="button"
                    fontWeight="regular"
                    color="text"
                    sx={{ cursor: "pointer", userSelect: "none", ml: -6 }}
                  >
                    &nbsp;&nbsp;Remember me
                  </MDTypography>
                  <MDTypography
                    variant="button"
                    fontWeight="regular"
                    color="success"
                    sx={{ cursor: "pointer", userSelect: "none" }}
                  >
                    <Link
                      component={RouterLink}
                      to="/forgot-password"
                      underline="always"
                      sx={{
                        textDecoration: "underline",
                        cursor: "pointer",
                        color: "success.main",
                      }}
                    >
                      Forgot Password?
                    </Link>
                  </MDTypography>
                </MDBox>
                <MDBox mt={4} mb={1}>
                  <MDButton
                    type="submit"
                    variant="gradient"
                    color="success"
                    fullWidth
                    disabled={isSubmitting}
                  >
                    Sign In
                  </MDButton>
                </MDBox>
                {/* <MDBox mt={2} mb={1}>
                  <MDButton
                    startIcon={<GoogleIcon />}
                    onClick={handleSignInWithGoogle}
                    variant="contained"
                    fullWidth
                    color="info"
                  >
                    Sign In with Google
                  </MDButton>
                </MDBox> */}

                <MDBox mt={3} mb={1} textAlign="center">
                  <MDTypography variant="button" color="text">
                    Don&apos;t have an account?{" "}
                    <MDTypography
                      component={RouterLink}
                      to="/authentication/sign-up"
                      variant="button"
                      color="success"
                      fontWeight="medium"
                      textGradient
                    >
                      Sign up
                    </MDTypography>
                  </MDTypography>
                </MDBox>
              </Form>
            )}
          </Formik>
        </MDBox>
      </Card>
    </BasicLayout>
  );
};

export default SignIn;
