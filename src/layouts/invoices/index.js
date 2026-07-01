import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useUser } from "context/userContext";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import FetchInvoicesButton from "helper/fetchInvoicesButton";

import { tableInvoiceData } from "./data";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import apiClient from "api-client";
import { QUICKBOOKS, QUICKBOOKS_INVOICE } from "api-client/endpoints";
import { Pagination } from "helper";

const Invoices = () => {
  const [invoiceData, setInvoiceData] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState([]);
  const [lastSync, setLastSync] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    fetchInvoiceData();
  }, [entriesPerPage]);

  const fetchInvoiceData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta: metaData, lastSyncedOn },
      } = await apiClient.get(QUICKBOOKS_INVOICE, {
        page,
        limit,
      });
      setInvoiceData(tableInvoiceData(data));
      setMeta(metaData);
      setLastSync(lastSyncedOn);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleRefetch = async () => {
    try {
      await apiClient.post(QUICKBOOKS);
      fetchInvoiceData();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleInvoice = (row) => navigate(`/invoices/${row?.id}`);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Invoices
          </MDTypography>
        </MDBox>
        <FetchInvoicesButton user={user} lastSync={lastSync} onRefetch={handleRefetch} />
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="invoices"
          table={invoiceData}
          showTotalEntries={true}
          isSorted={false}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          onRowClick={handleInvoice}
          fetchData={fetchInvoiceData}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default Invoices;
