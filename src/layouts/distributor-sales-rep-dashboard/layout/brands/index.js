import { useState, useEffect } from "react";
import { useAsyncDebounce } from "react-table";
import Card from "@mui/material/Card";
import MDBox from "components/MDBox";

import { useUser } from "context/userContext";
import { brandsTableAccountData } from "layouts/distributor-sales-rep-dashboard/data/salesRepBrandsData";
import { Pagination, defaultTimeFrame } from "helper";
import apiClient from "api-client";
import { SALES_REP } from "api-client/endpoints";
import { CardContent } from "@mui/material";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";

const SalesRepBrands = () => {
  const [brandData, setBrandData] = useState({ columns: [], rows: [] });
  const [dateRange, setDateRange] = useState(defaultTimeFrame);
  const [meta, setMeta] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);
  const { getUserId } = useUser();

  useEffect(() => {
    fetchBrands();
  }, [sortBy, sortOrder, dateRange, entriesPerPage]);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchBrands();
  };

  const debounceFetchBrands = useAsyncDebounce(() => {
    fetchBrands();
  }, 300);

  const fetchBrands = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`${SALES_REP}/${getUserId()}/brands`, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : ""),
        sortBy,
        sortOrder,
        ...dateRange,
      });

      setBrandData(brandsTableAccountData(data));
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  // disabling row click for now
  // const handleRowClick = (row) => navigate(`/brand-detail/${row?.id}`);

  const handleSortChange = (columnId, sortDirection) => {
    setSortBy(columnId);
    setSortOrder(sortDirection);
  };

  return (
    <Card>
      <CardContent>
        <MDBox>
          <PaginatedDataTableWithAccordion
            name="Brands"
            table={brandData}
            showTotalEntries={true}
            isSorted={true}
            onSortChange={handleSortChange}
            noEndBorder
            canSearch={true}
            entriesPerPage={true}
            onEntriesPerPageChange={setEntriesPerPage}
            fetchData={fetchBrands}
            meta={meta}
            onSearch={handleSearchChange}
            canDateFilter
            onChangeDateFilter={setDateRange}
            dateRangeValue={dateRange}
          />
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default SalesRepBrands;
