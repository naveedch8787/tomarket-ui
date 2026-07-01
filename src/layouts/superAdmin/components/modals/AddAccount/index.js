import { useState } from "react";
import { Modal, Collapse } from "@mui/material";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from "react-toastify";
import * as Yup from "yup";

import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";

import apiClient from "api-client";
import { ADMIN_CREATE_ACCOUNT } from "api-client/endpoints";
import { UserRole } from "helper";

const AddAccount = ({ accountType, onAdded }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);

  const handleClose = () => setOpen(false);

  const validationSchema = Yup.object({
    userName: Yup.string().required("Name is required"),
    userEmail: Yup.string().email("Invalid email format").required("Email is required"),
    accountName: Yup.string().required(
      `${accountType.charAt(0).toUpperCase() + accountType.slice(1)} Name is required`
    ),
  });

  const handleSubmit = async (values) => {
    try {
      await apiClient.post(ADMIN_CREATE_ACCOUNT, {
        email: values.userEmail,
        userName: values.userName,
        password: "*******",
        accountType: accountType,
        accountName: values.accountName,
        ...(accountType === "brand" ? { role: UserRole.BrandAdmin } : null),
        ...(accountType === "distributor" ? { role: UserRole.DistributorAdmin } : null),
        ...(accountType === "importer" ? { role: UserRole.ImporterAdmin } : null),
      });
      toast.success(`${accountType} added successfully`);
      onAdded();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      handleClose();
    }
  };

  return (
    <>
      <MDBox mr={2}>
        <MDButton variant="contained" color="success" onClick={handleOpen}>
          Add {accountType}
        </MDButton>
      </MDBox>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="add-user-modal-title"
        aria-describedby="add-user-modal-description"
      >
        <Collapse in={true} timeout="auto" unmountOnExit>
          <Formik
            initialValues={{
              userName: "",
              userEmail: "",
              password: "",
              accountType: accountType,
              accountName: "",
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched }) => (
              <Form noValidate>
                <MDBox mb={2} sx={style}>
                  <MDBox mb={4.5}>
                    <MDTypography variant="h5" gutterBottom>
                      Add New {accountType.charAt(0).toUpperCase() + accountType.slice(1)}
                    </MDTypography>
                  </MDBox>
                  <MDBox mb={2}>
                    <Field
                      name="accountName"
                      as={MDInput}
                      type="text"
                      label={`${accountType.charAt(0).toUpperCase() + accountType.slice(1)} Name`}
                      fullWidth
                      required
                      error={touched.accountName && !!errors.accountName}
                    />
                    <ErrorMessage name="accountName" component="h6" style={{ color: "red" }} />
                  </MDBox>
                  <MDBox display="flex" justifyContent="space-between" gap={2} mb={2}>
                    <MDBox flex={1}>
                      <Field
                        name="userEmail"
                        as={MDInput}
                        type="email"
                        label="Email"
                        fullWidth
                        required
                        error={touched.userEmail && !!errors.userEmail}
                      />
                      <ErrorMessage name="userEmail" component="h6" style={{ color: "red" }} />
                    </MDBox>

                    <MDBox flex={1}>
                      <Field
                        name="userName"
                        as={MDInput}
                        type="text"
                        label="Name"
                        fullWidth
                        required
                        error={touched.userName && !!errors.userName}
                      />
                      <ErrorMessage name="userName" component="h6" style={{ color: "red" }} />
                    </MDBox>
                  </MDBox>

                  <MDBox mt={4} mb={1}>
                    <MDButton type="submit" variant="gradient" color="success" fullWidth>
                      Add {accountType}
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

export default AddAccount;
