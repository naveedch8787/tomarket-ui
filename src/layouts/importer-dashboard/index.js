import { useState, useEffect } from "react";
import { useAsyncDebounce } from "react-table";
import { useUser } from "context/userContext";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import ChangePasswordModal from "../Modals/ChangePasswordModal.js";

const ImporterDashboard = () => {
  const {
    user: { isSuperAdmin },
  } = useUser();

  return (
    <>
      <Card>
        <MDBox p={3}>
          <MDTypography variant="h5" gutterBottom>
            Importers Dashboard
          </MDTypography>
        </MDBox>
      </Card>
      {!isSuperAdmin && <ChangePasswordModal />}
    </>
  );
};

export default ImporterDashboard;
