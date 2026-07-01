import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";
import { CardContent } from "@mui/material";

import { tableExternalOrderData } from "./data";

import { useUser } from "context/userContext";
import { useParams } from "react-router-dom";
import apiClient from "api-client";
import { Pagination, defaultTimeFrame } from "helper";
import useColumnClick from "hooks/useColumnClick";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const SalesRepExternalOrders = ({ expandable = true }) => {
  const [externalOrderData, setExternalOrderData] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState("ASC");
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { id } = useParams();
  const { getUserId } = useUser();
  const salesRepId = getUserId();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchExternalOrderData();
  }, [sortBy, sortOrder, dateRange, entriesPerPage]);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchOrders();
  };

  const debounceFetchOrders = useAsyncDebounce(() => {
    fetchExternalOrderData();
  }, 300);

  const fetchExternalOrderData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`public/external-orders/${id ? id : salesRepId}/sales-reps`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
        sortBy,
        sortOrder,
        ...dateRange,
      });

      setExternalOrderData(tableExternalOrderData(data));
      setMeta(metaData);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  return (
    <Card>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Orders"
          isExpandable={expandable}
          table={externalOrderData}
          showTotalEntries={true}
          isSorted={true}
          onSortChange={handleSortChange}
          noEndBorder
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          canSearch={true}
          fetchData={fetchExternalOrderData}
          meta={meta}
          onSearch={handleSearchChange}
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default SalesRepExternalOrders;
