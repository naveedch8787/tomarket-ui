import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import AddAccount from "../components/modals/AddAccount";

import { tableImporterData } from "./data";
import { handleSorting, Pagination } from "helper";
import apiClient from "api-client";
import { IMPORTERS } from "api-client/endpoints";

const SuperAdminImporters = () => {
  const [importerData, setImporterData] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();

  const columnNameMapping = {
    distributorName: "name",
  };

  useEffect(() => {
    fetchImporters();
  }, [sortBy, sortOrder, entriesPerPage]);

  const fetchImporters = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(IMPORTERS, {
        page,
        limit,
        search: searchValue || undefined,
        sortBy,
        sortOrder,
      });
      setImporterData(tableImporterData(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchImporters();
  };

  const debounceFetchImporters = useAsyncDebounce(() => {
    fetchImporters();
  }, 300);

  const handleRowClick = (row) =>
    navigate(`/importers/${row?.id}`, {
      state: { accountId: row?.accountId },
    });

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
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Importers
          </MDTypography>
        </MDBox>
        <MDBox
          sx={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <MDBox mr={2}>
            <MDBox mr={2}>
              <AddAccount accountType="importer" onAdded={fetchImporters} />
            </MDBox>
          </MDBox>
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="importers"
          table={importerData}
          showTotalEntries={true}
          isSorted={true}
          onSortChange={handleSortChange}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          canSearch={true}
          onRowClick={handleRowClick}
          fetchData={fetchImporters}
          meta={meta}
          onSearch={handleSearchChange}
        />
      </MDBox>
    </Card>
  );
};

export default SuperAdminImporters;
