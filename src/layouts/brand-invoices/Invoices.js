import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Card } from "@mui/material";
import Grid from "@mui/material/Grid";

import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import FetchInvoicesButton from "helper/fetchInvoicesButton";

import { tableFaireInvoiceData } from "layouts/faire-invoices/data";
import { tableInvoiceData } from "layouts/invoices/data";
import { QUICKBOOKS, FAIRE_INVOICES, QUICKBOOKS_INVOICES_BRAND } from "api-client/endpoints";
import { SourceType, Pagination } from "helper";
import apiClient from "api-client";
import { useUser } from "context/userContext";
import { useLoader } from "context/loaderContext";

const Invoices = () => {
  const [invoices, setInvoices] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [source, setSource] = useState({ id: 1, name: SourceType.QUICKBOOKS });
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [lastSync, setLastSync] = useState();
  const [sourceType] = useState([
    { id: 1, name: SourceType.QUICKBOOKS },
    { id: 2, name: SourceType.FAIRE },
  ]);
  const { user } = useUser();
  const { showLoader } = useLoader();
  const navigate = useNavigate();

  useEffect(() => {
    fetchInvoices();
  }, [source, sortBy, sortOrder, entriesPerPage]);

  const fetchInvoices = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const endpoint =
        source.name === SourceType.QUICKBOOKS ? QUICKBOOKS_INVOICES_BRAND : FAIRE_INVOICES;
      const {
        data: { data, meta: metaData, lastSyncedOn },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        sortBy,
        sortOrder,
      });
      source.name === SourceType.QUICKBOOKS
        ? setInvoices(tableInvoiceData(data))
        : setInvoices(tableFaireInvoiceData(data));
      setMeta(metaData);
      setLastSync(lastSyncedOn);
    } catch (error) {
      console.log(error?.message);
    } finally {
      showLoader(false);
    }
  };
  const handleInvoiceSourceChange = ({ id }) =>
    setSource(sourceType?.find((src) => src?.id === id));

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };
  const handleRefetch = async () => {
    try {
      await apiClient.post(QUICKBOOKS);
      fetchInvoices();
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };
  const handleRowClick = (row) => {
    if (source.name === SourceType.QUICKBOOKS) {
      navigate(`/customers/${row?.id}`);
    } else return;
  };

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDTypography variant="h5" gutterBottom>
          Invoices
        </MDTypography>
        <MDBox display="flex" alignItems="center">
          <FetchInvoicesButton
            user={user}
            lastSync={lastSync}
            onRefetch={handleRefetch}
            source={sourceType}
          />
          <Grid item>
            <Dropdown
              options={sourceType}
              onChange={handleInvoiceSourceChange}
              placeholder="Select type"
            />
          </Grid>
        </MDBox>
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
          onRowClick={handleRowClick}
        />
      </MDBox>
    </Card>
  );
};

export default Invoices;
