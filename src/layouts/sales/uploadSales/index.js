import { useState, useEffect } from "react";
import { toast } from "react-toastify";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import UploadFile from "layouts/buyers/components/UploadFile";
import Dropdown from "../../../components/Dropdown";
import api from "../../../axios";

const UploadSales = () => {
  const [file, setFile] = useState(null);
  const [distributors, setDistributors] = useState([]);
  const [selectedDistributor, setSelectedDistributor] = useState("1");

  useEffect(() => {
    fetchDistributors();
  }, []);

  const fetchDistributors = async () => {
    try {
      const response = await api.get("/distributors/list");
      setDistributors(response?.data);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleClose = (file) => setFile(file);

  const handleSubmit = async () => {
    if (!file) {
      toast.error("Please upload a file");
      return;
    }
    if (!selectedDistributor || !selectedDistributor.id) {
      toast.error("Please select a distributor");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("distributorId", selectedDistributor.id);

    try {
      showLoader(true);
      const response = await api.post("/sales/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success(response.data.message);
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Upload failed";
      toast.error(errorMessage);
    } finally {
      showLoader(false);
    }
  };

  const handleDistributorChange = (value) => {
    setSelectedDistributor(distributors?.find((dist) => dist?.id === value.id));
  };

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDTypography variant="h6" gutterBottom>
          Sales
        </MDTypography>
        <MDBox width="200px">
          <Dropdown
            options={distributors}
            onChange={handleDistributorChange}
            placeholder="Select Distributor"
            defaultPlaceholder={true}
          />
        </MDBox>
      </MDBox>
      <UploadFile onClose={handleClose} submitButton={true} handleSubmit={handleSubmit} />
    </Card>
  );
};

export default UploadSales;
