import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Card from "@mui/material/Card";
import { useAsyncDebounce } from "react-table";
import { CardContent, Switch } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { salesRepCustomersTableAccountData } from "layouts/distributor-sales-rep-dashboard/data/salesRepCustomersData";
import apiClient from "api-client";
import { handleSorting, Pagination, defaultTimeFrame } from "helper";
import { useUser } from "context/userContext";
import Dropdown from "components/Dropdown";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import useColumnClick from "hooks/useColumnClick";

export const newCustomerFilterOptions = [
  { id: 1, name: "red" },
  { id: 2, name: "yellow" },
  { id: 3, name: "green" },
  { id: 4, name: "none" },
];

const Customers = ({ renderCustomerData, heatMapDateRange = defaultTimeFrame }) => {
  const [customers, setCustomers] = useState({ columns: [], rows: [] });
  const [subTable, setSubTable] = useState({ subColumns: [], subRows: [] });
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [searchValue, setSearchValue] = useState("");
  const [dateRange, setDateRange] = useState(heatMapDateRange);
  const [newCustomerToggle, setNewCustomerToggle] = useState(false);
  const [selectedNewCustomerFilter, setSelectedNewCustomerFilter] = useState([]);
  const { handleColumnClick, columnRedirects } = useColumnClick();

  const navigate = useNavigate();
  const { id } = useParams();
  const { getUserId } = useUser();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchSalesRepCustomers();
  }, [sortBy, sortOrder, entriesPerPage, dateRange, newCustomerToggle, selectedNewCustomerFilter]);

  const fetchSalesRepCustomers = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta },
      } = await apiClient.get(`sales-rep/${id ? id : getUserId()}/customers`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
        newCustomerToggle,
        ...(!newCustomerToggle
          ? {
              sortByFlag:
                newCustomerFilterOptions.find((opt) => opt.id === selectedNewCustomerFilter)
                  ?.name ?? "none",
            }
          : {}),
      });
      setCustomers(salesRepCustomersTableAccountData(data));
      setMeta(meta);
      if (renderCustomerData) renderCustomerData();
    } catch (error) {
      console.error(error?.response?.data?.message, error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchTopProductsByCustomer = async (rowData) => {
    try {
      showLoader(true);
      const customerId = rowData?.id;
      const { data } = await apiClient.get(
        `buyers/${customerId}/top-products/salesRep/${id ? id : getUserId()}`,
        {
          ...dateRange,
        }
      );

      const { subColumns, subRows } = salesRepCustomersTableAccountData();
      const formattedSubRows = subRows({ topProducts: data });

      setSubTable({ subColumns, subRows: formattedSubRows });
      return formattedSubRows;
    } catch (error) {
      console.error(`Failed to fetch top products for customer ${customerId}:`, error);
      return [];
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const handleCustomerClick = (row) => navigate(`/customers/${row?.id}`);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBuyers();
  };

  const debounceFetchBuyers = useAsyncDebounce(() => {
    fetchSalesRepCustomers();
  }, 300);

  const handleNewCustomerToggle = () => setNewCustomerToggle((pre) => !pre);

  const handleNewCustomerSortField = (option) => setSelectedNewCustomerFilter(option.id);

  return (
    <Card>
      <CardContent>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <div />
          <MDBox display="flex" alignItems="center" justifyContent="space-between">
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
        <MDBox>
          <PaginatedDataTableWithAccordion
            name="Customers"
            table={customers}
            showTotalEntries={true}
            isSorted={true}
            noEndBorder
            canSearch={true}
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            onRowClick={handleCustomerClick}
            fetchData={fetchSalesRepCustomers}
            onSearch={handleSearchChange}
            meta={meta}
            onSortChange={handleSortChange}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
            subColumns={subTable?.subColumns}
            fetchSubRows={fetchTopProductsByCustomer}
            isExpandable={true}
            hasSubTable
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
          />
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default Customers;
