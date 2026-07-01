import { useState } from "react";
import { Modal, Box, Collapse } from "@mui/material";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from "react-toastify";
import * as Yup from "yup";

import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import apiClient from "api-client";
import { ADMIN_CREATE_ACCOUNT } from "api-client/endpoints";
import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const validationSchema = Yup.object({
  accountName: Yup.string().required("Company Name is required"),
});

const AddBrandFromAccountName = ({ accountType, onAdded }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);

  const handleClose = () => setOpen(false);

  const handleSubmit = async (values) => {
    try {
      await apiClient.post(ADMIN_CREATE_ACCOUNT, {
        accountName: values.accountName,
        accountType,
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
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
          }}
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
              <Form>
                <MDBox mb={2} sx={style}>
                  <MDBox mb={4.5}>
                    <MDTypography variant="h5" gutterBottom>
                      Add New {accountType}
                    </MDTypography>
                  </MDBox>
                  <MDBox mb={2}>
                    <Field
                      name="accountName"
                      as={MDInput}
                      type="text"
                      label="Account Name"
                      fullWidth
                      required
                    />
                    <ErrorMessage name="accountName" component="h6" style={{ color: "red" }} />
                  </MDBox>

                  <MDBox mt={4} mb={1}>
                    <MDButton type="submit" variant="gradient" color="success" fullWidth>
                      Add {accountType}
                    </MDButton>
                  </MDBox>
                </MDBox>
              </Form>
            </Formik>
          </Collapse>
        </Box>
      </Modal>
    </>
  );
};

export default AddBrandFromAccountName;
