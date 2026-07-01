import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { Card } from "@mui/material";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import SendReportModal from "muiComponents/Modals/SendReportModal";

import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import apiClient from "api-client";
import { DISTRIBUTOR_SALESREPS } from "api-client/endpoints";
import { useUser } from "context/userContext";
import { salesRepDataTable } from "./sales-rep-data";
import { useLoader } from "context/loaderContext";
import MDButton from "components/MDButton";

const SalesRep = () => {
  const {
    getDistributorId,
    user: { user },
  } = useUser();
  const { showLoader } = useLoader();
  const distributorId = getDistributorId();
  const [salesReps, setSalesReps] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selected, setSelected] = useState({});
  const [sendingReport, setSendingReport] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDistributorSalesReps();
  }, [sortBy, sortOrder, dateRange, entriesPerPage]);

  const openSendReportModal = (salesRepDetails) => {
    setSelected(salesRepDetails);
    setIsModalOpen(true);
  };

  const closeSendReportModal = () => {
    setIsModalOpen(false);
    setSelected({});
  };

  const sendReport = async (formData) => {
    try {
      setSendingReport(true);

      await apiClient.post(`reports/send/${selected.type}/${selected.id}`, {
        ...dateRange,
        name: formData.name,
        email: formData.email,
      });

      toast.success(`Report successfully sent to (${formData.email})`);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      setSendingReport(false);
    }
  };

  const fetchDistributorSalesReps = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`${DISTRIBUTOR_SALESREPS}/${distributorId}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });

      setSalesReps(salesRepDataTable(data, openSendReportModal));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchDistributorSalesReps();
  };

  const debounceFetchDistributorSalesReps = useAsyncDebounce(() => {
    fetchDistributorSalesReps();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleRowClick = (row) => navigate(`/sales-rep/${row?.id}`);

  return (
    <>
      <Card>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <MDTypography variant="h6" gutterBottom>
            Sales Rep
          </MDTypography>
          <MDButton
            onClick={(e) => {
              openSendReportModal({
                id: distributorId,
                type: "distributor",
                email: user?.email || "",
                name: user?.userName || "",
              });
            }}
            color="success"
            variant="gradient"
            size="medium"
            sx={{ fontSize: "12px" }}
          >
            Send Company Report
          </MDButton>
        </MDBox>
        <MDBox>
          <PaginatedDataTable
            name="sales-rep"
            table={salesReps}
            isSorted={true}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            onRowClick={handleRowClick}
            fetchData={fetchDistributorSalesReps}
            meta={meta}
            canSearch={true}
            onSearch={handleSearchChange}
            onSortChange={handleSortChange}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
          />
        </MDBox>
      </Card>
      <SendReportModal
        isOpen={isModalOpen}
        onClose={closeSendReportModal}
        onSend={sendReport}
        isLoading={sendingReport}
        initialValues={selected}
      />
    </>
  );
};

export default SalesRep;
