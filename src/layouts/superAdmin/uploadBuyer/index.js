import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import DropdownMenu from "muiComponents/MultiSelectDropdown";
import buyersData from "layouts/buyers/components/data";
import MDButton from "components/MDButton";
import UploadFileModal from "layouts/buyers/components/Modals/UploadFileModal";
import { useUser } from "context/userContext";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { ADMIN_BUYERS, BUYERS, BUYERS_UPLOAD } from "api-client/endpoints";
import apiClient from "api-client";
import { Pagination } from "helper";

const COLUMNS = [
  { Header: "Logo", accessor: "logo", align: "left" },
  { Header: "Display Name", accessor: "displayName", align: "center" },
  { Header: "Email", accessor: "email", align: "center" },
  { Header: "Show on Map", accessor: "showOnMap", align: "center" },
  { Header: "Business Name", accessor: "businessName", align: "center" },
  { Header: "Distributor", accessor: "distributor", align: "center" },
  { Header: "Sales Rep", accessor: "salesRep", align: "center" },
  { Header: "Restaurant Type", accessor: "restaurantType", align: "center" },
  { Header: "SKU Purchased", accessor: "skuPurchased", align: "center" },
  { Header: "Average Quantity", accessor: "averageQuantity", align: "center" },
  { Header: "Average Weekly Sales", accessor: "averageWeeklySales", align: "center" },
  { Header: "Weekly Trend", accessor: "weeklyTrend", align: "center" },
  { Header: "Monthly Trend", accessor: "monthlyTrend", align: "center" },
  { Header: "Units Sold Last Week", accessor: "unitsSoldLastWeek", align: "center" },
];

// const BUYER_FILE_HEADERS = [
//   {
//     id: "displayName",
//     displayName: "DisplayName",
//   },
//   {
//     id: "email",
//     displayName: "Email",
//   },
//   {
//     id: "city",
//     displayName: "City",
//   },
//   {
//     id: "line1",
//     displayName: "Address",
//   },
//   {
//     id: "postalCode",
//     displayName: "PostalCode",
//   },
//   {
//     id: "countrySubDivisionCode",
//     displayName: "CountrySubDivisionCode",
//   },
//   {
//     id: "country",
//     displayName: "Country",
//   },
// ];

const BUYER_FILE_HEADERS = [
  {
    id: "displayName",
    displayName: "Bussiness Name",
  },
  {
    id: "email",
    displayName: "Email",
  },
  {
    id: "city",
    displayName: "City",
  },
  {
    id: "line1",
    displayName: "Address",
  },
  {
    id: "postalCode",
    displayName: "PostalCode",
  },
  {
    id: "countrySubDivisionCode",
    displayName: "CountrySubDivisionCode",
  },
  {
    id: "country",
    displayName: "Country",
  },
  {
    id: "totalSales",
    displayName: "Total Sales",
  },
  {
    id: "recentlyOrderedProduct",
    displayName: "recently ordered Product",
  },
  {
    id: "sku",
    displayName: "SKU",
  },
  {
    id: "quantity",
    displayName: "Quantity",
  },
  {
    id: "distributorName",
    displayName: "Distributor Name",
  },
  {
    id: "unitsSoldLastWeek",
    displayName: "Units Sold Last Week",
  },
  {
    id: "unitsSoldLastMonth",
    displayName: "Units Sold Last Month",
  },
];

const UploadBuyers = () => {
  const [tableColumns, setTableColumns] = useState([
    "id",
    "logo",
    "displayName",
    "email",
    // "showOnMap",
  ]);

  const [buyers, setBuyers] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState();
  const [number, setNumber] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const {
    user: { isImpersonating, isSuperAdmin },
  } = useUser();

  useEffect(() => {
    fetchBuyers();
  }, [entriesPerPage]);

  const fetchBuyers = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const url = isSuperAdmin && !isImpersonating ? ADMIN_BUYERS : BUYERS;
      const {
        data: { data, meta },
      } = await apiClient.get(url, { page, limit });

      const updatedBuyer = data?.map((row) => ({
        ...row,
        displayName: row?.displayName,
        totalSales: row?.totalSales || 0,
        recentlyOrderedProduct: row?.recentOrderedProduct?.productName || "N/A",
        sku: row?.recentOrderedProduct?.productSKU || "N/A",
        quantity: row?.recentOrderedProduct?.productQuantity || 0,
        distributorName: row?.distributorName || "N/A",
      }));
      setBuyers(buyersData(tableColumns, updatedBuyer, handleShowOnMapToggle));
      setMeta(meta);
    } catch (error) {
      console.log(error?.message);
    }
  };

  const handleShowOnMapToggle = async (rowId, value) => {
    try {
      await apiClient.patch(BUYERS + `/${rowId}`, { showOnMap: value });
      // setBuyers(
      //   (prevData) =>
      //     prevData?.rows?.map((row) => (row.id === rowId ? { ...row, showOnMap: value } : row)) //line to be fixed
      // );
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleOpen = () => setOpen(true);

  const handleModalClose = () => setOpen(false);

  const handleClose = (fileData) => setFile(fileData);

  const handleNumberChange = (e) => setNumber(e.target.value);

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("id", number);
    try {
      const response = await apiClient.post(
        BUYERS_UPLOAD,
        formData,
        {},
        { "Content-Type": "multipart/form-data" }
      );
      toast.success(response?.data?.message);
    } catch (error) {
      toast.error(error?.message);
    } finally {
      setOpen(false);
    }
  };

  // const refetchBuyers = async () => {
  //   try {
  //     setLoading(true);
  //     const res = await api.get("buyers/refetch-buyer");
  //     if (res.data) {
  //       setRefresh(!refresh);
  //     }
  //   } catch (error) {
  //     toast.error(error?.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <>
      <Card>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <MDBox>
            <MDTypography variant="h5" gutterBottom>
              Buyers
            </MDTypography>
          </MDBox>
          <MDBox
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <MDBox mr={2}>
              <input
                type="text"
                value={number}
                onChange={handleNumberChange}
                placeholder="Enter id"
                style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </MDBox>
            <MDBox mr={2}>
              <MDButton variant="contained" color="success" onClick={handleOpen}>
                Upload File
              </MDButton>
            </MDBox>
            <DropdownMenu
              tableColumns={tableColumns}
              columns={COLUMNS}
              setTableColumns={setTableColumns}
            />
          </MDBox>
        </MDBox>
        <MDBox>
          <PaginatedDataTable
            name="customers"
            table={buyers}
            isSorted={false}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            // onRowClick={handleBuyer}
            fetchData={fetchBuyers}
            meta={meta}
          />
        </MDBox>
      </Card>
      {open && (
        <UploadFileModal
          open={open}
          fileName="TM-buyer-upload-template"
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleSubmit={handleSubmit}
          columns={BUYER_FILE_HEADERS}
          heading="Download Buyer Template From Here"
          number={number}
          onNumberChange={handleNumberChange}
        />
      )}
    </>
  );
};

export default UploadBuyers;
