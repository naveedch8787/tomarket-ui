import { useEffect, useState } from "react";

import { Card } from "@mui/material";
import Grid from "@mui/material/Grid";

import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import { tableFaireInvoiceData } from "layouts/faire-invoices/data";
import { tableInvoiceData } from "layouts/invoices/data";

import apiClient from "api-client";
import { FAIRE_INVOICES } from "api-client/endpoints";
import { handleSorting, Pagination } from "helper";

const Invoices = () => {
  const [invoices, setInvoices] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [source, setSource] = useState({ id: 1, name: "quickbooks" });
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const [sourceType] = useState([
    { id: 1, name: "quickbooks" },
    { id: 2, name: "faire" },
  ]);

  useEffect(() => {
    fetchInvoices();
  }, [source, sortBy, sortOrder, entriesPerPage]);

  const fetchInvoices = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const endpoint = source.name === "quickbooks" ? "quickbook-invoice/invoices" : FAIRE_INVOICES;
      const {
        data: { data, meta: metaDta },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        sortBy,
        sortOrder,
      });
      source.name === "quickbooks"
        ? setInvoices(tableInvoiceData(data))
        : setInvoices(tableFaireInvoiceData(data));
      setMeta(metaDta);
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleInvoiceSourceChange = ({ id }) =>
    setSource(sourceType?.find((src) => src?.id === id));

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox display="flex" justifyContent="space-between" alignItems="center">
          <MDTypography variant="h5" gutterBottom>
            Invoices
          </MDTypography>
        </MDBox>
        <Grid item xs={12} sm={4}>
          <Dropdown
            options={sourceType}
            onChange={handleInvoiceSourceChange}
            placeholder="Select Source"
          />
        </Grid>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="invoices"
          table={invoices}
          showTotalEntries={true}
          isSorted={true}
          onSortChange={handleSortChange}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchInvoices}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default Invoices;
