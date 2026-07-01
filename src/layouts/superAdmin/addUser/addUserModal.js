import * as Yup from "yup";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { Collapse, Modal } from "@mui/material";

import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import Dropdown from "components/Dropdown";
import { UserRole } from "helper";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const validationSchema = Yup.object({
  userName: Yup.string().required("Name is required"),
  userEmail: Yup.string().email("Invalid email format").required("Email is required"),
  role: Yup.string().required("Role is required"),
});

const getUserRoleOptions = (userType) => {
  if (userType === UserRole.DistributorAdmin)
    return [
      { id: UserRole.DistributorAdmin, name: "Distributor Admin" },
      { id: UserRole.SalesRep, name: "Sales Rep" },
    ];
  else if (userType === UserRole.BrandAdmin)
    return [{ id: UserRole.BrandAdmin, name: "Brand Admin" }];
  else if (userType === UserRole.ImporterAdmin)
    return [{ id: UserRole.ImporterAdmin, name: "Importer Admin" }];
};

const AddUserModal = ({ open, onClose, handleAddUser, userType = UserRole.SuperAdmin }) => {
  const handleSubmit = (values) => {
    handleAddUser(values);
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="add-user-modal-title"
        aria-describedby="add-user-modal-description"
      >
        <Collapse in={open} timeout="auto" unmountOnExit>
          <Formik
            initialValues={{
              userName: "",
              userEmail: "",
              role: userType,
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ setFieldValue, values }) => (
              <Form>
                <MDBox mb={2} sx={style}>
                  <MDBox mb={4.5}>
                    <MDTypography variant="h5" component="h1" mb={3}>
                      Add New User
                    </MDTypography>
                  </MDBox>
                  <MDBox display="flex" flexDirection="column" mb={2} gap={1}>
                    <Field
                      name="userEmail"
                      as={MDInput}
                      type="email"
                      label="Email"
                      fullWidth
                      required
                    />
                    <ErrorMessage name="userEmail" component="h6" style={{ color: "red" }} />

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
                  {userType !== UserRole.SuperAdmin && (
                    <MDBox flex={1}>
                      <Dropdown
                        name="role"
                        options={getUserRoleOptions(userType)}
                        onChange={(selected) => setFieldValue("role", selected.id)}
                        selected={values.role}
                        placeholder="Select User Role"
                        defaultPlaceholder={true}
                      />
                      <ErrorMessage name="role" component="h6" style={{ color: "red" }} />
                    </MDBox>
                  )}
                  <MDBox mt={2} display="flex" justifyContent="flex-end">
                    <MDButton type="submit" variant="gradient" color="success">
                      Add User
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

export default AddUserModal;
