import React, { useEffect, useState } from "react";

import { Card, CardContent } from "@mui/material";

import { brandSaleRepTableData } from "layouts/distributor-dashboard/data/tables/brandSalesRepTable";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import MDBox from "components/MDBox";
import apiClient from "api-client";
import { useParams } from "react-router-dom";
import { useUser } from "context/userContext";
import { useLoader } from "context/loaderContext";
import useColumnClick from "hooks/useColumnClick";
import { handleSorting, defaultTimeFrame } from "helper";

const BrandSalesRep = () => {
  const { id } = useParams();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();
  const { showLoader } = useLoader();
  const { handleColumnClick, columnRedirects } = useColumnClick();

  const [topSalesReps, setTopSalesReps] = useState({ columns: [], rows: [] });
  const [sortBy, setSortBy] = useState();
  const [sortOrder, setSortOrder] = useState();
  const [dateRange, setDateRange] = useState(defaultTimeFrame);

  useEffect(() => {
    fetchTopSalesReps();
  }, [sortBy, sortOrder, dateRange]);

  const fetchTopSalesReps = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`brands/${id}/top-sales-rep/${distributorId}`, {
        sortBy,
        sortOrder,
        ...dateRange,
      });
      setTopSalesReps(brandSaleRepTableData(data));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <MDBox mt={4}>
      <Card>
        <CardContent>
          <PaginatedDataTableWithAccordion
            name="Top Sales Reps"
            table={topSalesReps}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            isSorted
            onSortChange={handleSortChange}
            fetchData={fetchTopSalesReps}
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
    </MDBox>
  );
};

export default BrandSalesRep;
