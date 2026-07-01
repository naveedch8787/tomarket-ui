import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CsvDownloader from "react-csv-downloader";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import UploadFile from "layouts/buyers/components/UploadFile";
import { csvStyle } from "layouts/buyers/components/Modals/UploadFileModal";
import Dropdown from "components/Dropdown";

import api from "../../../axios";
import { useLoader } from "context/loaderContext";

const data = [];
const PRODUCT_FILE_HEADERS = [
  {
    id: "productName",
    displayName: "Product Name",
  },
  {
    id: "sku",
    displayName: "sku",
  },
  {
    id: "brandName",
    displayName: "Brand Name",
  },
  {
    id: "category",
    displayName: "Category",
  },
  {
    id: "subCategory",
    displayName: "SubCategory",
  },
  {
    id: "subCategoryLevel1",
    displayName: "SubCategory Level 1",
  },
  {
    id: "description",
    displayName: "Description",
  },
  {
    id: "price",
    displayName: "Price",
  },
  {
    id: "packSize",
    displayName: "Pack Size",
  },
];

const UploadProduct = () => {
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
      const response = await api.get("/distributors/list");
      setDistributors(response?.data);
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
    formData.append("distributorId", selectedDistributor.id);

    try {
      showLoader(true);
      const response = await api.post("products/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success(response?.data?.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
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
        <MDTypography variant="h5" gutterBottom>
          Products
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
          Download Products Upload template from here
        </MDTypography>
        <CsvDownloader
          style={csvStyle}
          filename="TM-product-upload-template"
          extension=".xls"
          separator=","
          wrapColumnChar=""
          columns={PRODUCT_FILE_HEADERS}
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

export default UploadProduct;
