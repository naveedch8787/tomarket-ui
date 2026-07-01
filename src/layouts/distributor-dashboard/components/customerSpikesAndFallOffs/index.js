import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "@mui/material";

import MDBox from "components/MDBox";
import CustomDatePicker from "components/CustomDatePicker";

import { CustomerSpikesFallOffTable } from "layouts/distributor-dashboard/data/tables/customerSpikeFallOffTable";
import { handleSorting, Pagination, Trend, defaultTimeFrame } from "helper";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import CustomDateFilter from "components/CustomDateFilter";
import { useProductSelection } from "context/useProductSelection";

const CustomerSpikesAndFalloffs = () => {
  const { id } = useParams();
  const { setSelectedProductId } = useProductSelection();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();
  const navigate = useNavigate();
  const { showLoader } = useLoader();

  const [fallOffTableData, setFallOffTableData] = useState({ columns: [], rows: [] });
  const [fallOffMeta, setFallOffMeta] = useState();
  const [fallOffSearchValue, setFallOffSearchValue] = useState("");
  const [fallOffSortBy, setFallOffSortBy] = useState(null);
  const [fallOffSortOrder, setFallOffSortOrder] = useState(null);
  const [fallOffEntriesPerPage, setFallOffEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [customRange, setCustomRange] = useState(defaultTimeFrame);
  const [spikeTableData, setSpikeTableData] = useState({ columns: [], rows: [] });
  const [spikeMeta, setSpikeMeta] = useState();
  const [spikeSearchValue, setSpikeSearchValue] = useState("");
  const [spikeSortBy, setSpikeSortBy] = useState(null);
  const [spikeSortOrder, setSpikeSortOrder] = useState(null);
  const [spikeEntriesPerPage, setSpikeEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [spikeMonthYear, setSpikeMonthYear] = useState(null);

  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() - 1);

  const onIconClick = (id) => {
    setSelectedProductId(id);
  };

  const fetchCustomerFallOffs = async (
    page = Pagination.DefaultPage,
    limit = fallOffEntriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`distributors/customer/fall-spike/${distributorId}/${id}`, {
        page,
        limit,
        ...(fallOffSearchValue ? { search: fallOffSearchValue } : {}),
        ...(fallOffSortBy ? { sortBy: fallOffSortBy } : {}),
        ...(fallOffSortOrder ? { sortOrder: fallOffSortOrder } : {}),
        trend: Trend.Fall,
        ...(customRange ? customRange : {}),
      });

      setFallOffTableData(
        CustomerSpikesFallOffTable(data, Trend.Fall, {
          onIconClick,
        })
      );
      setFallOffMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchCustomerSpikes = async (
    page = Pagination.DefaultPage,
    limit = spikeEntriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData, monthYear },
      } = await apiClient.get(`distributors/customer/fall-spike/${distributorId}/${id}`, {
        page,
        limit,
        ...(spikeSearchValue ? { search: spikeSearchValue } : {}),
        ...(spikeSortBy ? { sortBy: spikeSortBy } : {}),
        ...(spikeSortOrder ? { sortOrder: spikeSortOrder } : {}),
        trend: Trend.Spike,
        ...(spikeMonthYear ? { monthYear: spikeMonthYear } : {}),
      });

      setSpikeTableData(CustomerSpikesFallOffTable(data, Trend.Spike, { monthYear, onIconClick }));
      setSpikeMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const debounceFetchCustomerFallOffs = useAsyncDebounce(fetchCustomerFallOffs, 300);

  const debounceFetchCustomerSpikes = useAsyncDebounce(fetchCustomerSpikes, 300);

  useEffect(() => {
    fetchCustomerFallOffs();
  }, [id, fallOffSortBy, fallOffSortOrder, fallOffEntriesPerPage, customRange]);

  useEffect(() => {
    fetchCustomerSpikes();
  }, [id, spikeSortBy, spikeSortOrder, spikeEntriesPerPage, spikeMonthYear]);

  const handleFallOffSearchChange = (value) => {
    setFallOffSearchValue(value);
    debounceFetchCustomerFallOffs();
  };

  const handleSpikeSearchChange = (value) => {
    setSpikeSearchValue(value);
    debounceFetchCustomerSpikes();
  };

  const handleRowClick = (rowData) =>
    rowData?.id ? navigate(`/products/${rowData?.id}`) : navigate(`/products`);

  const handleFallOffSortChange = (columnId, sortDirection) =>
    handleSorting(
      columnId,
      sortDirection,
      fallOffSortBy,
      fallOffSortOrder,
      setFallOffSortBy,
      setFallOffSortOrder
    );

  const handleSpikeSortChange = (columnId, sortDirection) =>
    handleSorting(
      columnId,
      sortDirection,
      spikeSortBy,
      spikeSortOrder,
      setSpikeSortBy,
      setSpikeSortOrder
    );

  return (
    <>
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" mt={2} mb={2}>
            <div />
            <CustomDateFilter onChange={setCustomRange} value={customRange} exclude={["all"]} />
          </MDBox>
          <PaginatedDataTableWithAccordion
            name="Fall-Offs"
            table={fallOffTableData}
            isSorted={true}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setFallOffEntriesPerPage(value)}
            fetchData={fetchCustomerFallOffs}
            meta={fallOffMeta}
            canSearch
            searchValue={fallOffSearchValue}
            onSearch={handleFallOffSearchChange}
            onSortChange={handleFallOffSortChange}
            onRowClick={handleRowClick}
          />
        </CardContent>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" mt={2} mb={2}>
            <div />
            <CustomDatePicker mode="month-year" onChange={(val) => setSpikeMonthYear(val)} />
          </MDBox>
          <PaginatedDataTableWithAccordion
            name="Spikes"
            table={spikeTableData}
            isSorted={true}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setSpikeEntriesPerPage(value)}
            fetchData={fetchCustomerSpikes}
            meta={spikeMeta}
            canSearch
            searchValue={spikeSearchValue}
            onSearch={handleSpikeSearchChange}
            onSortChange={handleSpikeSortChange}
            onRowClick={handleRowClick}
          />
        </CardContent>
      </Card>
    </>
  );
};

export default CustomerSpikesAndFalloffs;
