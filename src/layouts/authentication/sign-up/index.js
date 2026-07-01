import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Link, Link as RouterLink, useNavigate } from "react-router-dom";
import { Formik, Field, Form, ErrorMessage, useFormikContext } from "formik";

import * as Yup from "yup";
import Card from "@mui/material/Card";
import { Grid, IconButton, InputAdornment } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import MDBox from "components/MDBox";
import Loader from "components/Loader";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import BasicLayout from "../components/BasicLayout";
import GooglePlacesAutocomplete from "google/GooglePlacesAutocomplete";

import apiClient from "api-client";
import { AUTH_REGISTER } from "api-client/endpoints";

import { backgroundImage, tomarketLogo } from "assets/assets";
import { UserRole } from "helper";
import { useLoader } from "context/loaderContext";

function AutofillWatcher() {
  const { values, setFieldValue } = useFormikContext();

  useEffect(() => {
    const timeout = setTimeout(() => {
      const email = document.querySelector('input[name="email"]')?.value;
      const userName = document.querySelector('input[name="userName"]')?.value;
      const password = document.querySelector('input[name="password"]')?.value;
      const confirmPassword = document.querySelector('input[name="confirmPassword"]')?.value;

      if (email && !values.email) setFieldValue("email", email);
      if (userName && !values.userName) setFieldValue("userName", userName);
      if (password && !values.password) setFieldValue("password", password);
      if (confirmPassword && !values.confirmPassword)
        setFieldValue("confirmPassword", confirmPassword);
    }, 300);

    return () => clearTimeout(timeout);
  }, [values, setFieldValue]);

  return null;
}

const SignUp = () => {
  const navigate = useNavigate();
  const { showLoader } = useLoader();
  const [hidePassword, setHidePassword] = useState(true);
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true);

  const initialValues = {
    accountName: "",
    mailingAddress: "",
    accountType: "brand",
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
    shopifyAppUrl: "",
    acceptTerms: false,
    paymentAgreement: false,
    role: UserRole.BrandAdmin,
  };

  const validationSchema = Yup.object({
    accountName: Yup.string().required("Company Name is required"),
    mailingAddress: Yup.string().required("Mailing Address is required"),
    userName: Yup.string().required("Full Name is required"),
    email: Yup.string().email("Invalid email format").required("User Email is required"),
    password: Yup.string()
      .required("Password is required")
      .min(7, "Password must be at least 7 characters"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Confirm Password is required"),
    shopifyAppUrl: Yup.string().notRequired(),
    acceptTerms: Yup.boolean()
      .oneOf([true], "You must accept the terms and conditions")
      .required("You must accept the terms and conditions"),
    paymentAgreement: Yup.boolean()
      .oneOf([true], "You must accept the payment agreement")
      .required("You must accept the payment agreement"),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      showLoader(true);
      await apiClient.post(AUTH_REGISTER, values);
      toast.success("User Registered Successfully");
      setTimeout(() => {
        navigate("/authentication/sign-in");
      }, 1000);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
      setSubmitting(false);
    }
  };

  const handlePlaceSelected = (place, setFieldValue) => {
    setFieldValue("mailingAddress", place.formatted_address);
  };

  const handleTogglePasswordVisibility = () => setHidePassword(!hidePassword);

  const handleToggleConfirmPasswordVisibility = () => setHideConfirmPassword(!hideConfirmPassword);

  return (
    <BasicLayout image={backgroundImage} formType="signup">
      <MDBox
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          px: 2,
        }}
      >
        <Card sx={{ width: 600 }}>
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
            <MDBox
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
          </MDBox>

          <MDBox pt={4} pb={3} px={3}>
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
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
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Field
                        name="accountName"
                        as={MDInput}
                        type="text"
                        label="Account Name"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                      <ErrorMessage name="accountName" component="h6" style={{ color: "red" }} />
                    </Grid>

                    <Grid item xs={12}>
                      <Field name="mailingAddress">
                        {({ field, form }) => (
                          <GooglePlacesAutocomplete
                            value={field.value}
                            onChange={field.onChange(field.name)}
                            onPlaceSelected={(place) =>
                              handlePlaceSelected(place, form.setFieldValue)
                            }
                            label="Mailing Address"
                          />
                        )}
                      </Field>
                      <ErrorMessage name="mailingAddress" component="h6" style={{ color: "red" }} />
                    </Grid>

                    <Grid item xs={12}>
                      <Field
                        name="shopifyAppUrl"
                        as={MDInput}
                        type="text"
                        label="Shopify App Link"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                      <ErrorMessage name="shopifyAppUrl" component="h6" style={{ color: "red" }} />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Field
                        name="userName"
                        as={MDInput}
                        type="text"
                        label="Full Name"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                      <ErrorMessage name="userName" component="h6" style={{ color: "red" }} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Field
                        name="email"
                        as={MDInput}
                        type="email"
                        label="User Email"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                      <ErrorMessage name="email" component="h6" style={{ color: "red" }} />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Field
                        name="password"
                        as={MDInput}
                        type={hidePassword ? "password" : "text"}
                        label="Password"
                        fullWidth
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
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Field
                        name="confirmPassword"
                        as={MDInput}
                        type={hideConfirmPassword ? "password" : "text"}
                        label="Confirm Password"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={handleToggleConfirmPasswordVisibility}
                                edge="end"
                              >
                                {hideConfirmPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <ErrorMessage
                        name="confirmPassword"
                        component="h6"
                        style={{ color: "red" }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Field type="checkbox" name="acceptTerms" />
                      <label style={{ marginLeft: "8px", fontSize: "16px", color: "#717577" }}>
                        I accept the{" "}
                        <Link
                          to="/terms-and-conditions"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#4caf50", textDecoration: "underline" }}
                        >
                          terms and conditions
                        </Link>
                      </label>
                      <ErrorMessage name="acceptTerms" component="h6" style={{ color: "red" }} />
                      <br />
                      <Field type="checkbox" name="paymentAgreement" />
                      <label style={{ marginLeft: "8px", fontSize: "16px", color: "#717577" }}>
                        I accept the{" "}
                        <Link
                          to="/payment-agreement"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#4caf50", textDecoration: "underline" }}
                        >
                          payment authorization agreement
                        </Link>
                      </label>
                      <ErrorMessage
                        name="paymentAgreement"
                        component="h6"
                        style={{ color: "red" }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <MDButton
                        type="submit"
                        variant="gradient"
                        color="success"
                        fullWidth
                        disabled={isSubmitting}
                      >
                        Sign Up
                      </MDButton>
                    </Grid>

                    <Grid item xs={12} textAlign="center">
                      <MDTypography variant="button" color="text">
                        Already have an account?{" "}
                        <MDTypography
                          component={RouterLink}
                          to="/authentication/sign-in"
                          variant="button"
                          color="success"
                          fontWeight="medium"
                          textGradient
                        >
                          Sign in
                        </MDTypography>
                      </MDTypography>
                    </Grid>
                  </Grid>
                </Form>
              )}
            </Formik>
          </MDBox>
        </Card>
      </MDBox>
    </BasicLayout>
  );
};

export default SignUp;
