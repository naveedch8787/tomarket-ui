import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Formik, Form, ErrorMessage } from "formik";
import * as Yup from "yup";

import { Collapse, Modal } from "@mui/material";

import Dropdown from "components/Dropdown";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

import apiClient from "api-client";
import { ACCOUNT_STATE, STATES } from "api-client/endpoints";

import { style } from "layouts/buyers/components/Modals/UploadFileModal";

const StateModal = ({ open, handleClose, onCancel, accountId, selectedState: _selectedState }) => {
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState(_selectedState);

  useEffect(() => {
    fetchStates();
  }, []);

  useEffect(() => {
    if (_selectedState) {
      setSelectedState(_selectedState);
    }
  }, [_selectedState]);

  const validationSchema = Yup.object({
    name: Yup.string().required("State is required"),
  });

  const initialValues = {
    name: selectedState?.name || "",
  };

  const fetchStates = async () => {
    try {
      const { data } = await apiClient.get(STATES);

      const statesWithAbbreviations = data?.map((state) => ({
        ...state,
        name: `${state?.name} (${state?.abbreviation})`,
      }));
      setStates(statesWithAbbreviations);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleStateChange = ({ id }, setFieldValue) => {
    const state = states?.find((state) => state?.id === id);
    setSelectedState(state);
    setFieldValue("name", state?.name);
  };

  const handleAddState = async () => {
    try {
      await apiClient.patch(ACCOUNT_STATE, {
        accountId: Number(accountId),
        abbreviation: selectedState?.abbreviation,
      });
      toast.success("State updated successfully!");
      handleClose();
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Collapse in={true} timeout="auto" unmountOnExit>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleAddState}
        >
          {({ isSubmitting, setFieldValue }) => (
            <Form>
              <MDBox mb={2} sx={style}>
                <MDBox mb={4.5}>
                  <MDTypography variant="h5" gutterBottom>
                    Set Account State
                  </MDTypography>
                </MDBox>
                <MDBox display="flex" alignItems="center">
                  <MDBox>
                    <Dropdown
                      options={states}
                      onChange={(state) => handleStateChange(state, setFieldValue)}
                      placeholder="Select State"
                      defaultPlaceholder={true}
                      selected={selectedState?.id}
                    />
                  </MDBox>
                </MDBox>
                <ErrorMessage name="name" component="h6" style={{ color: "red" }} />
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
                    onClick={() => {
                      setFieldValue("name", undefined);
                      setSelectedState(_selectedState);
                      onCancel();
                    }}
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
  );
};

export default StateModal;
