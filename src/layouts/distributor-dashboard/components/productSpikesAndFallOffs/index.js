import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAsyncDebounce } from "react-table";

import { Card, CardContent } from "@mui/material";
import MDBox from "components/MDBox";
import CustomDatePicker from "components/CustomDatePicker";

import { ProductSpikesFalloffTable } from "layouts/distributor-dashboard/data/tables/productSpikeFallOffTable";
import { Pagination, Trend, handleSorting, defaultTimeFrame } from "helper";
import { useUser } from "context/userContext";
import { DISTRIBUTORS } from "api-client/endpoints";
import apiClient from "api-client";
import useColumnClick from "hooks/useColumnClick";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import CustomDateFilter from "components/CustomDateFilter";

const ProductsSpikesAndFalloffs = () => {
  const { id } = useParams();
  const { getDistributorId } = useUser();
  const distributorId = getDistributorId();
  const { handleColumnClick, columnRedirects } = useColumnClick();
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

  const fetchProductFallOffs = async (
    page = Pagination.DefaultPage,
    limit = fallOffEntriesPerPage
  ) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`${DISTRIBUTORS}/product/fall-spike/${distributorId}/${id}`, {
        page,
        limit,
        ...(fallOffSearchValue ? { search: fallOffSearchValue } : {}),
        ...(fallOffSortBy ? { sortBy: fallOffSortBy } : {}),
        ...(fallOffSortOrder ? { sortOrder: fallOffSortOrder } : {}),
        trend: Trend.Fall,
        ...(customRange ? customRange : {}),
      });

      setFallOffTableData(ProductSpikesFalloffTable(data, Trend.Fall));
      setFallOffMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchProductSpikes = async (page = Pagination.DefaultPage, limit = spikeEntriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData, monthYear },
      } = await apiClient.get(`${DISTRIBUTORS}/product/fall-spike/${distributorId}/${id}`, {
        page,
        limit,
        ...(spikeSearchValue ? { search: spikeSearchValue } : {}),
        ...(spikeSortBy ? { sortBy: spikeSortBy } : {}),
        ...(spikeSortOrder ? { sortOrder: spikeSortOrder } : {}),
        trend: Trend.Spike,
        ...(spikeMonthYear ? { monthYear: spikeMonthYear } : {}),
      });

      setSpikeTableData(ProductSpikesFalloffTable(data, Trend.Spike, monthYear));
      setSpikeMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const debounceFetchProductFallOffs = useAsyncDebounce(fetchProductFallOffs, 300);

  const debounceFetchProductSpikes = useAsyncDebounce(fetchProductSpikes, 300);

  useEffect(() => {
    fetchProductFallOffs();
  }, [id, fallOffSortBy, fallOffSortOrder, fallOffEntriesPerPage, customRange]);

  useEffect(() => {
    fetchProductSpikes();
  }, [id, spikeSortBy, spikeSortOrder, spikeEntriesPerPage, spikeMonthYear]);

  const handleFallOffSearchChange = (value) => {
    setFallOffSearchValue(value);
    debounceFetchProductFallOffs();
  };

  const handleSpikeSearchChange = (value) => {
    setSpikeSearchValue(value);
    debounceFetchProductSpikes();
  };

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
            name="Fall-Off"
            table={fallOffTableData}
            isSorted={true}
            showTotalEntries={true}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setFallOffEntriesPerPage(value)}
            fetchData={fetchProductFallOffs}
            meta={fallOffMeta}
            canSearch
            searchValue={fallOffSearchValue}
            onSearch={handleFallOffSearchChange}
            onSortChange={handleFallOffSortChange}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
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
            fetchData={fetchProductSpikes}
            meta={spikeMeta}
            canSearch
            searchValue={spikeSearchValue}
            onSearch={handleSpikeSearchChange}
            onSortChange={handleSpikeSortChange}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
          />
        </CardContent>
      </Card>
    </>
  );
};

export default ProductsSpikesAndFalloffs;
