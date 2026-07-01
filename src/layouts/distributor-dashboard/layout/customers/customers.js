import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import Card from "@mui/material/Card";
import { CardContent, Switch } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { distributorCustomersData } from "./data";
import useColumnClick from "hooks/useColumnClick";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import apiClient from "api-client";
import { DISTRIBUTOR_CUSTOMERS, USERS } from "api-client/endpoints";
import { useUser } from "context/userContext";
import Dropdown from "components/Dropdown";
import { newCustomerFilterOptions } from "layouts/distributor-sales-rep-dashboard/layout/customers/customers";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const Customers = ({ renderCustomerData }) => {
  const navigate = useNavigate();
  const { getDistributorId, getAccountId } = useUser();
  const accountId = getAccountId();
  const { showLoader } = useLoader();

  const [customers, setCustomers] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [sortOrder, setSortOrder] = useState(null);

  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const [salesRepOptions, setSalesRepOptions] = useState([]);
  const [selectedNewCustomerFilter, setSelectedNewCustomerFilter] = useState([]);
  const [selectedSalesRep, setSelectedSalesRep] = useState([]);
  const [newCustomerToggle, setNewCustomerToggle] = useState(false);
  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { subColumns: distributorCustomerSubColumns } = distributorCustomersData();

  useEffect(() => {
    fetchDistributorCustomers();
  }, [
    sortBy,
    sortOrder,
    dateRange,
    entriesPerPage,
    selectedSalesRep,
    newCustomerToggle,
    selectedNewCustomerFilter,
  ]);

  useEffect(() => {
    const fetchSalesReps = async () => {
      try {
        showLoader(true);
        const { data } = await apiClient.get(`${USERS}/${accountId}/sales-rep`);
        const reps = data?.map((rep) => ({
          id: rep?.id,
          name: rep?.userName,
        }));
        setSalesRepOptions(reps);
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      } finally {
        showLoader(false);
      }
    };

    fetchSalesReps();
  }, [accountId]);

  const fetchDistributorCustomers = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`${DISTRIBUTOR_CUSTOMERS}/${getDistributorId()}`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
        filterBy: { salesRep: selectedSalesRep },
        newCustomerToggle,
        ...(!newCustomerToggle
          ? {
              sortByFlag:
                newCustomerFilterOptions.find((opt) => opt.id === selectedNewCustomerFilter)
                  ?.name ?? "none",
            }
          : {}),
      });

      setCustomers(distributorCustomersData(data));
      setMeta(metaData);
      if (renderCustomerData) renderCustomerData();
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopProductsByCustomer = async (rowData) => {
    try {
      showLoader(true);
      const customerId = rowData?.id;
      const { data } = await apiClient.get(
        `buyers/${customerId}/top-products/distributor/${getDistributorId()}`,
        {
          ...dateRange,
        }
      );

      const { subRows } = distributorCustomersData();
      const formattedSubRows = subRows({ topProducts: data });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch top products for customer ${customerId}:`, error);
      return [];
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchDistributorCustomers();
  };

  const debounceFetchDistributorCustomers = useAsyncDebounce(() => {
    fetchDistributorCustomers();
  }, 300);

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleNewCustomerToggle = () => setNewCustomerToggle((pre) => !pre);

  const handleNewCustomerSortField = (option) => setSelectedNewCustomerFilter(option.id);

  return (
    <>
      <Card>
        <CardContent>
          <MDBox p={3} display="flex" justifyContent="space-between" alignItems="center">
            <div />
            <MDBox display="flex" alignItems="center">
              <MDTypography variant="h6" width="8rem">
                Filter by:
              </MDTypography>
              <Dropdown
                placeholder="Select Sales Rep"
                options={salesRepOptions}
                selected={selectedSalesRep}
                onChange={setSelectedSalesRep}
                getOptionLabel={(option) => option?.name}
                multiSelect
                maxSelections={5}
                selectionUnit="Reps"
              />
              <MDBox display="flex" alignItems="center" justifyContent="space-between" pl={2}>
                {!newCustomerToggle && (
                  <Dropdown
                    placeholder="Select Filter"
                    options={newCustomerFilterOptions}
                    selected={selectedNewCustomerFilter}
                    onChange={handleNewCustomerSortField}
                  />
                )}
                <MDTypography variant="button" fontWeight="regular" color="text" sx={{ ml: 2 }}>
                  View New Customers
                </MDTypography>
                <Switch checked={newCustomerToggle} onChange={handleNewCustomerToggle} />
              </MDBox>
            </MDBox>
          </MDBox>

          <MDBox>
            <PaginatedDataTableWithAccordion
              name="Customers"
              table={customers}
              isSorted={true}
              showTotalEntries={true}
              noEndBorder
              entriesPerPage={true}
              onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
              onRowClick={(row) => navigate(`/customers/${row?.id}`)}
              fetchData={fetchDistributorCustomers}
              meta={meta}
              canSearch
              onSearch={handleSearchChange}
              onSortChange={handleSortChange}
              canDateFilter
              onChangeDateFilter={setDateRange}
              dateRangeValue={dateRange}
              subColumns={distributorCustomerSubColumns}
              fetchSubRows={fetchTopProductsByCustomer}
              isExpandable
              hasSubTable
              onColumnClick={{
                columns: Object.keys(columnRedirects),
                handler: handleColumnClick,
              }}
            />
          </MDBox>
        </CardContent>
      </Card>
    </>
  );
};

export default Customers;
