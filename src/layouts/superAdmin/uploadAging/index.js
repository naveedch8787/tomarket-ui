import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CsvDownloader from "react-csv-downloader";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import UploadFile from "layouts/buyers/components/UploadFile";
import { csvStyle } from "layouts/buyers/components/Modals/UploadFileModal";
import Dropdown from "components/Dropdown";

import apiClient from "api-client";
import { DISTRIBUTORS_LIST } from "api-client/endpoints";
import { useLoader } from "context/loaderContext";

const data = [];
const AGING_FILE_HEADERS = [
  {
    id: "companyName",
    displayName: "Company Name",
  },
  {
    id: "paymentTerms",
    displayName: "Payment Terms",
  },
  {
    id: "salesID",
    displayName: "Sales ID",
  },
  {
    id: "daysOld0-7",
    displayName: "Days Old 0 - 7",
  },
  {
    id: "daysOld8-14",
    displayName: "Days Old 8 - 14",
  },
  {
    id: "daysOld15-30",
    displayName: "Days Old 15 - 30",
  },
  {
    id: "daysOld31-60",
    displayName: "Days Old 31 - 60",
  },
  {
    id: "daysOldOver60",
    displayName: "Days Old Over 60",
  },
];

const UploadAging = () => {
  const [file, setFile] = useState(null);
  const [distributors, setDistributors] = useState([]);
  const [selectedDistributor, setSelectedDistributor] = useState(null);

  const { showLoader } = useLoader();

  useEffect(() => {
    fetchDistributors();
  }, []);

  const fetchDistributors = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(DISTRIBUTORS_LIST);
      setDistributors(data);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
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

    try {
      showLoader(true);
      const response = await apiClient.post(
        `customer-aging/upload/${selectedDistributor.id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success(response?.data?.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleDistributorChange = (value) =>
    setSelectedDistributor(distributors?.find((dist) => dist?.id === value.id));

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDTypography variant="h5" gutterBottom>
          Aging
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
      <MDBox display="flex" justifyContent="center" alignItems="center" p={2}>
        <MDTypography id="modal-title" variant="h6" component="h2">
          Download Aging Upload template from here
        </MDTypography>
        <CsvDownloader
          style={csvStyle}
          filename="TM-aging-upload-template"
          extension=".xls"
          separator=","
          wrapColumnChar=""
          columns={AGING_FILE_HEADERS}
          datas={data}
          text="DOWNLOAD"
        />
      </MDBox>
      <MDBox p={3}>
        <UploadFile onClose={handleClose} submitButton={true} handleSubmit={handleSubmit} />
      </MDBox>
    </Card>
  );
};

export default UploadAging;
