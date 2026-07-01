import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import Card from "@mui/material/Card";

import apiClient from "api-client";
import { CustomerPurchaseHistoryTable } from "./data";
import { Pagination } from "helper";
import useColumnClick from "hooks/useColumnClick";
import { useUser } from "context/userContext";
import { CardContent } from "@mui/material";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";

const SalesRepCustomerPurchaseHistory = ({ productId }) => {
  const [purchaseHistory, setPurchaseHistory] = useState({ columns: [], rows: [] });
  const [meta, setMeta] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  const { getUserId } = useUser();
  const { handleColumnClick, columnRedirects } = useColumnClick();
  const salesRepId = getUserId();
  const { showLoader } = useLoader();

  useEffect(() => {
    fetchCustomerPurchaseHistory();
  }, [productId, sortBy, sortOrder, entriesPerPage]);

  const fetchCustomerPurchaseHistory = async (
    page = Pagination.DefaultPage,
    limit = entriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(
        `products/${salesRepId}/sales-rep/${productId}/product-purchase-history`,
        {
          page,
          limit,
          ...(searchValue ? { search: searchValue } : ""),
          ...(sortBy ? { sortBy } : {}),
          ...(sortOrder ? { sortOrder } : {}),
        }
      );

      setPurchaseHistory(CustomerPurchaseHistoryTable(data));
      setMeta(metaData);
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

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  const debounceFetchInventory = useAsyncDebounce(() => {
    fetchCustomerPurchaseHistory();
  }, 300);

  return (
    <Card>
      <CardContent>
        <PaginatedDataTableWithAccordion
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
          onColumnClick={{
            columns: Object.keys(columnRedirects),
            handler: handleColumnClick,
          }}
        />
      </CardContent>
    </Card>
  );
};

export default SalesRepCustomerPurchaseHistory;
