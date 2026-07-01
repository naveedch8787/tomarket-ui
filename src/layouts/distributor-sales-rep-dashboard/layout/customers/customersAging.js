import { useState, useEffect } from "react";
import { useAsyncDebounce } from "react-table";
import { useParams } from "react-router-dom";
import useColumnClick from "hooks/useColumnClick";

import Card from "@mui/material/Card";
import { CardContent } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import Dropdown from "components/Dropdown";
import { useUser } from "context/userContext";
import { CustomersAgingSourceOptions as SourceOptions, handleSorting, Pagination } from "helper";
import apiClient from "api-client";
import { CUSTOMER_AGING_BY_SALES_REP_OR_DISTRIBUTOR } from "api-client/endpoints";
import { customersAgingTableData } from "layouts/distributor-sales-rep-dashboard/data/customerAgingTable";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import { defaultTimeFrame } from "helper";

const CustomersAging = ({ agingRef, isAging = false }) => {
  const [customersAging, setCustomersAging] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [aging, setAging] = useState(SourceOptions[0].name);
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const { columnRedirects, handleColumnClick } = useColumnClick();

  const { getUserId } = useUser();
  const { id } = useParams();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchSalesRepCustomersAging();
  }, [aging, sortBy, sortOrder, entriesPerPage, dateRange]);

  const fetchSalesRepCustomersAging = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(
        `${CUSTOMER_AGING_BY_SALES_REP_OR_DISTRIBUTOR}/${id ? id : getUserId()}`,
        {
          page,
          limit,
          duration: aging?.name,
          ...(searchValue ? { search: searchValue } : ""),
          ...(sortBy ? { sortBy } : {}),
          ...(sortOrder ? { sortOrder } : {}),
          filter: "salesRepId",
          ...dateRange,
        }
      );

      setCustomersAging(customersAgingTableData(data));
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
    debounceFetchBuyers();
  };

  const debounceFetchBuyers = useAsyncDebounce(() => {
    fetchSalesRepCustomersAging();
  }, 300);

  const handleCustomersAgingChange = ({ id }) =>
    setAging(SourceOptions?.find((src) => src?.id === id));

  return (
    <Card>
      <CardContent>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <div />
          <MDBox mr={2} display="flex" justifyContent="space-between" alignItems="center">
            <MDTypography p={2} variant="h5">
              Aging:
            </MDTypography>
            <Dropdown
              options={SourceOptions}
              onChange={handleCustomersAgingChange}
              placeholder="Select Aging"
              selected={SourceOptions[0].id}
              fullWidth
            />
          </MDBox>
        </MDBox>
        <MDBox ref={agingRef}>
          <PaginatedDataTableWithAccordion
            name="Aging Report"
            table={customersAging}
            showTotalEntries={true}
            isSorted={true}
            noEndBorder
            canSearch={true}
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
            fetchData={fetchSalesRepCustomersAging}
            onSearch={handleSearchChange}
            meta={meta}
            onSortChange={handleSortChange}
            isExpandable={isAging}
            onChangeDateFilter={setDateRange}
            canDateFilter
            dateRangeValue={dateRange}
          />
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default CustomersAging;
