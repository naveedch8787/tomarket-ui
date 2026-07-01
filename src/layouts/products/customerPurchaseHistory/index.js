import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import { useParams, useNavigate } from "react-router-dom";

import MDBox from "components/MDBox";
import Card from "@mui/material/Card";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import apiClient from "api-client";
import { customerPurchaseHistoryTable } from "./customerPurchaseHistoryTable";
import { handleSorting, Pagination } from "helper";
import { useLoader } from "context/loaderContext";
import { useUser } from "context/userContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";
import Dropdown from "components/Dropdown";

const CustomerPurchaseHistory = ({ productId }) => {
  const [purchaseHistory, setPurchaseHistory] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [customerOptions, setCustomerOptions] = useState([]);

  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);
  const [dateRange, setDateRange] = useState(defaultDateRange);
  const [selectedCustomer, setSelectedCustomer] = useState(
    customerOptions.map((customer) => customer?.id)
  );

  const { id } = useParams();
  const {
    user: { isImpersonating, isSuperAdmin },
  } = useUser();
  const { showLoader } = useLoader();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomerPurchaseHistory();
  }, [productId, dateRange, sortBy, sortOrder, entriesPerPage, selectedCustomer]);

  useEffect(() => {
    fetchDistinctCustomersForProduct();
  }, [productId, dateRange]);

  const fetchCustomerPurchaseHistory = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`products/${id}/purchase-history`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        ...(!(isSuperAdmin && !isImpersonating) ? dateRange : {}),
        filterBy: { customerIds: selectedCustomer },
      });

      setPurchaseHistory(customerPurchaseHistoryTable(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchDistinctCustomersForProduct = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`products/${id}/customers`, {
        ...(!(isSuperAdmin && !isImpersonating) ? dateRange : {}),
      });

      setCustomerOptions(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchInventory();
  };

  const handleCustomerChange = (value) => {
    setSelectedCustomer(value);
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  const debounceFetchInventory = useAsyncDebounce(() => {
    fetchCustomerPurchaseHistory();
  }, 300);

  const handleRowClick = (row) => navigate(`/customers/${row?.id}`);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h5" gutterBottom>
            Customer Purchase History
          </MDTypography>
        </MDBox>
      </MDBox>
      <MDBox display="flex" alignItems="center" justifyContent="flex-end" gap={3} marginRight={3}>
        <MDBox width="250px">
          <Dropdown
            placeholder="Select Customers"
            options={customerOptions}
            selected={selectedCustomer}
            onChange={handleCustomerChange}
            getOptionLabel={(option) => option?.name}
            multiSelect
            maxSelections={5}
            selectionUnit="Customers"
          />
        </MDBox>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="Customer Purchase History"
          table={purchaseHistory}
          showTotalEntries={true}
          entriesPerPage={true}
          onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
          isSorted={true}
          canSearch={true}
          noEndBorder
          fetchData={fetchCustomerPurchaseHistory}
          onSearch={handleSearchChange}
          onSortChange={handleSortChange}
          meta={meta}
          onRowClick={handleRowClick}
          {...(!(isSuperAdmin && !isImpersonating)
            ? {
                canDateFilter: true,
                onChangeDateFilter: setDateRange,
                dateRangeValue: dateRange,
              }
            : {})}
        />
      </MDBox>
    </Card>
  );
};

export default CustomerPurchaseHistory;
