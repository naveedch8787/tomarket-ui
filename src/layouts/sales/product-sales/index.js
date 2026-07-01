import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Card from "@mui/material/Card";
import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import UploadFileModal from "layouts/Buyers/components/Modals/UploadFileModal";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { useUser } from "context/userContext";

import { salesData } from "../data";
import { AccountType, Pagination } from "helper";
import { SALES_UPLOAD, SALES_PRODUCT_SALE } from "api-client/endpoints";
import apiClient from "api-client";

const ProductSales = () => {
  const [open, setOpen] = useState(false);
  const [meta, setMeta] = useState();
  const [uploadFile, setUploadFile] = useState(null);
  const [productSale, setProductSale] = useState({ columns: [], rows: [] });
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const navigate = useNavigate();
  const { productId } = useParams();

  const {
    user: {
      user: {
        account: { accountType },
      },
    },
  } = useUser();

  useEffect(() => {
    fetchSalesData();
  }, [entriesPerPage]);

  const fetchSalesData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(SALES_PRODUCT_SALE + `/${productId}`, { page, limit });
      if (data) {
        setProductSale(salesData(data));
        setMeta(metaData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpen = () => setOpen(true);

  const handleModalClose = () => setOpen(false);

  const handleClose = (file) => setUploadFile(file);

  const handleSubmit = async () => {
    if (uploadFile) {
      const formData = new FormData();
      formData.append("file", uploadFile);
      try {
        const response = await apiClient.post(
          SALES_UPLOAD,
          formData,
          {},
          { "Content-Type": "multipart/form-data" }
        );
        toast.success(response?.data?.message);
      } catch (error) {
        toast.error(error?.response?.data?.message || error?.message);
      } finally {
        setOpen(false);
      }
    }
  };

  const handleRowClick = (data) => navigate(`/product-sales/${data.id}`);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h6" gutterBottom>
            Sales
          </MDTypography>
        </MDBox>
        {accountType === AccountType.DISTRIBUTOR && (
          <MDBox>
            <MDButton variant="contained" color="success" onClick={handleOpen}>
              Upload File
            </MDButton>
          </MDBox>
        )}
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="products"
          table={productSale}
          showTotalEntries={true}
          isSorted={false}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          showCheckbox={false}
          onRowClick={handleRowClick}
          fetchData={fetchSalesData}
          meta={meta}
        />
      </MDBox>
      {open && (
        <UploadFileModal
          open={open}
          fileName="TM-sales-upload-template"
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleSubmit={handleSubmit}
          heading="Download Sales Template From Here"
        />
      )}
    </Card>
  );
};

export default ProductSales;
