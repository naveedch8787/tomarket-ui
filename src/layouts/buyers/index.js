import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import buyersData from "layouts/buyers/components/data";
import UploadFileModal from "./components/Modals/UploadFileModal";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { useUser } from "context/userContext";
import { handleSorting, Pagination } from "helper";
import useColumnClick from "hooks/useColumnClick";

import { ADMIN_BUYERS, BUYERS, BUYERS_UPLOAD } from "api-client/endpoints";
import apiClient from "api-client";
import { useLoader } from "context/loaderContext";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const BUYER_FILE_HEADERS = [
  {
    id: "displayName",
    displayName: "Business Name",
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
    id: "mostOrderedProduct",
    displayName: "most ordered Product",
  },
  {
    id: "noOfOrders",
    displayName: "No Of Orders",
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

const columnNameMapping = {
  businessName: "displayName",
};

const Buyers = () => {
  const tableColumns = [
    "id",
    "displayName",
    "mostOrderedProduct",
    "productId",
    "productQuantity",
    "noOfOrders",
    "distributorName",
    "repName",
    "salesRepId",
  ];

  const [buyers, setBuyers] = useState({ columns: [], rows: [] });
  const [subTable, setSubTable] = useState({ subColumns: [], subRows: [] });
  const [meta, setMeta] = useState();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { showLoader } = useLoader();
  const {
    user: { isImpersonating, isSuperAdmin },
    getBrandId,
  } = useUser();

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);
  const [dateRange, setDateRange] = useState(defaultDateRange);

  const brandId = getBrandId();

  useEffect(() => {
    fetchBuyers();
  }, [entriesPerPage, dateRange, sortBy, sortOrder]);

  const fetchBuyers = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const url = isSuperAdmin && !isImpersonating ? ADMIN_BUYERS : BUYERS;
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(url, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...(!(isSuperAdmin && !isImpersonating) && dateRange ? dateRange : {}),
      });
      setBuyers(buyersData(tableColumns, data, handleShowOnMapToggle));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopProductsByCustomer = async (rowData) => {
    if (!brandId) return [];
    const customerId = rowData?.id;
    try {
      showLoader(true);
      const { data } = await apiClient.get(`buyers/${customerId}/brand/${brandId}/top-products`, {
        ...dateRange,
      });

      const { subColumns, subRows } = buyersData([], [], buyers);
      const formattedSubRows = subRows({ topProducts: data });

      setSubTable({ subColumns, subRows: formattedSubRows });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch top products for brand ${brandId}:`, error);
      return [];
    } finally {
      showLoader(false);
    }
  };

  const handleShowOnMapToggle = async (rowId, value) => {
    try {
      await apiClient.patch(BUYERS + `/${rowId}`, { showOnMap: value });
      setBuyers(
        (prevData) => prevData.map((row) => (row.id === rowId ? { ...row, showOnMap: value } : row)) //line to be fixed
      );
    } catch (error) {
      toast.error(error?.message || error?.response?.data?.message);
    }
  };

  const navigate = useNavigate();

  const handleOpen = () => setOpen(true);

  const handleModalClose = () => setOpen(false);

  const handleClose = (fileData) => setFile(fileData);

  const handleBuyer = (row) => navigate(`/customers/${row?.id}`);

  const addBuyer = () => navigate("/buyer/add");

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await apiClient.post(
        BUYERS_UPLOAD,
        formData,
        {},
        { "Content-Type": "multipart/form-data" }
      );
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error?.message);
    } finally {
      setOpen(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBuyers();
  };

  const debounceFetchBuyers = useAsyncDebounce(() => {
    fetchBuyers();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(
      columnId,
      sortDirection,
      sortBy,
      sortOrder,
      setSortBy,
      setSortOrder,
      columnNameMapping
    );

  return (
    <>
      {isSuperAdmin && !isImpersonating ? (
        <Card>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
            <MDBox>
              <MDTypography variant="h5" gutterBottom>
                Customers
              </MDTypography>
            </MDBox>
            <MDBox
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "space-between",
              }}
            >
              {/* <MDBox mr={2}>
              <MDButton variant="contained" color="success" onClick={handleOpen}>
                Upload File
              </MDButton>
            </MDBox> */}

              {/* <MDButton
              onClick={() => addBuyer()}
              type="button"
              color="success"
              variant="gradient"
              sx={{ mr: 2 }}
              name="Add Buyer"
            >
              Add Buyer
            </MDButton> */}
            </MDBox>
          </MDBox>
          <MDBox>
            <PaginatedDataTable
              name="Customers"
              table={buyers}
              isSorted={true}
              showTotalEntries={true}
              noEndBorder
              entriesPerPage={true}
              onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
              onRowClick={handleBuyer}
              fetchData={fetchBuyers}
              meta={meta}
              canSearch={true}
              onSearch={handleSearchChange}
              onSortChange={handleSortChange}
              onColumnClick={{
                columns: Object.keys(columnRedirects),
                handler: handleColumnClick,
              }}
            />
          </MDBox>
        </Card>
      ) : (
        <Card>
          <CardContent sx={{ display: "flex", flexDirection: "column" }}>
            <PaginatedDataTableWithAccordion
              name="Customers"
              table={buyers}
              isSorted={true}
              showTotalEntries={true}
              noEndBorder
              entriesPerPage={true}
              onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
              onRowClick={handleBuyer}
              fetchData={fetchBuyers}
              meta={meta}
              isExpandable
              canSearch={true}
              onSearch={handleSearchChange}
              onSortChange={handleSortChange}
              onColumnClick={{
                columns: Object.keys(columnRedirects),
                handler: handleColumnClick,
              }}
              hasSubTable
              subColumns={subTable?.subColumns}
              fetchSubRows={fetchTopProductsByCustomer}
              canDateFilter
              onChangeDateFilter={setDateRange}
              dateRangeValue={dateRange}
            />
          </CardContent>
        </Card>
      )}
      {open && (
        <UploadFileModal
          open={open}
          fileName="TM-buyer-upload-template"
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleSubmit={handleSubmit}
          columns={BUYER_FILE_HEADERS}
          heading="Download Buyer Template From Here"
        />
      )}
    </>
  );
};

export default Buyers;
