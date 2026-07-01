import { useEffect, useState } from "react";
import { Card } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import { tableFaireInvoiceData } from "./data";

import apiClient from "api-client";
import { FAIRE_INVOICES } from "api-client/endpoints";
import { Pagination } from "helper";

const FaireInvoices = () => {
  const [faireInvoiceData, setFaireInvoiceData] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState([]);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  useEffect(() => {
    fetchInvoiceData();
  }, [entriesPerPage]);

  const fetchInvoiceData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(FAIRE_INVOICES, { page, limit });
      setFaireInvoiceData(tableFaireInvoiceData(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Faire Invoices
          </MDTypography>
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="invoices"
          table={faireInvoiceData}
          showTotalEntries={true}
          isSorted={false}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          fetchData={fetchInvoiceData}
          meta={meta}
        />
      </MDBox>
    </Card>
  );
};

export default FaireInvoices;
