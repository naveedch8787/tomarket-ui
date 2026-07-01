import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import AddAccount from "../components/modals/AddAccount";

import { tableAccountData } from "./data";
import apiClient from "api-client";
import { handleSorting, Pagination } from "helper";

const SuperAdminDistributors = () => {
  const [distributorData, setDistributorData] = useState({ columns: [], rows: [] });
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
    fetchDistributors();
  }, [sortBy, sortOrder, entriesPerPage]);

  const fetchDistributors = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`distributors`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
        sortBy,
        sortOrder,
      });
      setDistributorData(tableAccountData(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchDistributors();
  };

  const debounceFetchDistributors = useAsyncDebounce(() => {
    fetchDistributors();
  }, 300);

  const handleRowClick = (row) =>
    navigate(`/distributors/${row?.id}`, {
      state: { accountId: row?.accountId },
    });

  const handleSortChange = (columnId, sortDirection) => {
    handleSorting(
      columnId,
      sortDirection,
      sortBy,
      sortOrder,
      setSortBy,
      setSortOrder,
      columnNameMapping
    );
  };

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Distributors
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
              <AddAccount accountType="distributor" onAdded={fetchDistributors} />
            </MDBox>
          </MDBox>
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="distributors"
          table={distributorData}
          showTotalEntries={true}
          isSorted={true}
          onSortChange={handleSortChange}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          canSearch={true}
          onRowClick={handleRowClick}
          fetchData={fetchDistributors}
          meta={meta}
          onSearch={handleSearchChange}
        />
      </MDBox>
    </Card>
  );
};

export default SuperAdminDistributors;
