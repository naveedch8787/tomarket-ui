import { useEffect, useState } from "react";

import Card from "@mui/material/Card";
import { useAsyncDebounce } from "react-table";
import { CardContent } from "@mui/material";

import MDBox from "components/MDBox";

import { exportHistoryTableData } from "layouts/brand-exports/data";
import apiClient from "api-client";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const ExportHistoryTable = () => {
  const [exportHistory, setExportHistory] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);
  const [dateRange, setDateRange] = useState(defaultDateRange);

  const [searchValue, setSearchValue] = useState("");

  const { showLoader } = useLoader();

  useEffect(() => {
    fetchBrandExportHistory();
  }, [sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchBrandExportHistory = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`export-history`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });
      setExportHistory(exportHistoryTableData(data));
      setMeta(meta);
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchExportHistory();
  };

  const debounceFetchExportHistory = useAsyncDebounce(() => {
    fetchBrandExportHistory();
  }, 300);

  return (
    <Card>
      <CardContent>
        <MDBox>
          <PaginatedDataTableWithAccordion
            name="Export History"
            table={exportHistory}
            showTotalEntries={true}
            isSorted={true}
            noEndBorder
            canSearch={true}
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            fetchData={fetchBrandExportHistory}
            onSearch={handleSearchChange}
            meta={meta}
            onSortChange={handleSortChange}
            isExpandable={true}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
          />
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default ExportHistoryTable;
