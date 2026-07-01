import { useState } from "react";
import { Formik, Form, ErrorMessage, Field } from "formik";
import * as Yup from "yup";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/material.css";
import { parsePhoneNumberFromString, isValidNumber } from "libphonenumber-js";

import { Collapse, Modal } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";
import GooglePlacesAutocomplete from "google/GooglePlacesAutocomplete";
import { createGlobalStyle } from "styled-components";
import { getLocationObject, formatLocation } from "helper";

const GlobalStyles = createGlobalStyle`
  .pac-container {
    z-index: 9999 !important;
  }
`;

const validationSchema = Yup.object().shape({
  mailingAddress: Yup.string().required("Mailing address is required"),
  contact: Yup.string()
    .required("Contact is required")
    .test("is-valid-phone", "Enter a valid US phone number", (value) => {
      if (!value) return false;
      try {
        const phoneNumber = parsePhoneNumberFromString(value, "US");
        if (!phoneNumber || phoneNumber.country !== "US") {
          return false;
        }
        return isValidNumber(phoneNumber.number);
      } catch (error) {
        return false;
      }
    }),
});

const EditUserModal = ({ open, user, onUpdate, onCancel, onClose, location }) => {
  const [locationData, setLocationData] = useState(location[0]?.location);

  const initialValues = {
    mailingAddress: locationData ? formatLocation(location[0]?.location) : "",
    contact: user?.contact || "",
    userName: user?.userName || "",
  };

  const handleEditUser = (values, { setSubmitting }) => {
    setSubmitting(false);
    onUpdate({ ...values, mailingAddress: locationData });
  };

  const handlePlaceSelected = (place, setFieldValue) => {
    const location = getLocationObject(place);
    setLocationData(location);
    setFieldValue("mailingAddress", formatLocation(location));
  };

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
            validationSchema={validationSchema}
            onSubmit={handleEditUser}
          >
            {({ isSubmitting, setFieldValue, values, touched, errors }) => (
              <Form>
                <MDBox mb={2} sx={style}>
                  <MDBox mb={4.5}>
                    <MDTypography variant="h5" gutterBottom>
                      Update User Details
                    </MDTypography>
                  </MDBox>
                  <MDBox mb={2}>
                    <Field
                      name="userName"
                      as={MDInput}
                      type="text"
                      label="Name"
                      fullWidth
                      required
                    />
                    <ErrorMessage name="userName" component="h6" style={{ color: "red" }} />
                  </MDBox>
                  <MDBox mb={2}>
                    <Field name="mailingAddress">
                      {({ field, form }) => (
                        <GooglePlacesAutocomplete
                          value={values?.mailingAddress}
                          onChange={field.onChange(field.name)}
                          onPlaceSelected={(place) =>
                            handlePlaceSelected(place, form.setFieldValue)
                          }
                          label="Address"
                        />
                      )}
                    </Field>
                    <ErrorMessage name="mailingAddress" component="h6" style={{ color: "red" }} />
                  </MDBox>

                  <MDBox mt={2}>
                    <PhoneInput
                      country={"us"}
                      value={values.contact}
                      onChange={(phone) => setFieldValue("contact", phone)}
                      inputStyle={{ height: "50px" }}
                      isValid={() => !(touched.contact && errors.contact)}
                    />
                    {touched.contact && errors.contact && (
                      <div style={{ color: "red", fontSize: "12px", marginTop: "5px" }}>
                        {errors.contact}
                      </div>
                    )}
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

export default EditUserModal;
