import { useState, useEffect } from "react";
import { useAsyncDebounce } from "react-table";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Card from "@mui/material/Card";
import CustomDatePicker from "components/CustomDatePicker";
import MDBox from "components/MDBox";
import { CardContent } from "@mui/material";

import { spikesAndFallOffsTable } from "layouts/distributor-dashboard/data/tables/spikesAndFallOffsTable";
import apiClient from "api-client";
import { Pagination, Trend, handleSorting, defaultTimeFrame } from "helper";
import { useUser } from "context/userContext";
import useColumnClick from "hooks/useColumnClick";
import { useScrollView } from "hooks";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";
import { useLoader } from "context/loaderContext";
import CustomDateFilter from "components/CustomDateFilter";
import { useProductSelection } from "context/useProductSelection";

const SalesRepSpikesAndFallOffs = ({ heatMapMonthYear = undefined }) => {
  const { id } = useParams();
  const { getUserId } = useUser();
  const { handleColumnClick, columnRedirects } = useColumnClick();
  const { ref, scrollIntoView } = useScrollView();
  const { hash } = useLocation();
  const isSpike = hash.replace("#", "") === "Spikes";
  const { showLoader } = useLoader();

  // Fall-Offs States
  const [fallOffTableData, setFallOffTableData] = useState({ columns: [], rows: [] });
  const [fallOffMeta, setFallOffMeta] = useState([]);
  const [fallOffSearchValue, setFallOffSearchValue] = useState("");
  const [fallOffSortBy, setFallOffSortBy] = useState();
  const [fallOffSortOrder, setFallOffSortOrder] = useState();
  const [fallOffEntriesPerPage, setFallOffEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [customRange, setCustomRange] = useState(defaultTimeFrame);
  // Spikes States
  const [spikeTableData, setSpikeTableData] = useState({ columns: [], rows: [] });
  const [spikeMeta, setSpikeMeta] = useState([]);
  const [spikeSearchValue, setSpikeSearchValue] = useState("");
  const [spikeSortBy, setSpikeSortBy] = useState();
  const [spikeSortOrder, setSpikeSortOrder] = useState(null);
  const [spikeEntriesPerPage, setSpikeEntriesPerPage] = useState(Pagination.DefaultLimit);
  const [spikeMonthYear, setSpikeMonthYear] = useState(heatMapMonthYear ? heatMapMonthYear : null);
  const [isFall, setIsFall] = useState(false);
  const { setSelectedProductId } = useProductSelection();
  const navigate = useNavigate();

  const onProductClick = (item) => {
    if (item?.productId && item?.customerId) {
      setSelectedProductId(item?.productId);
      navigate(`/customers/${item?.customerId}`);
    }
  };

  useEffect(() => {
    if (isSpike && isFall) {
      scrollIntoView();
    }
  }, [isFall, isSpike]);

  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() - 1);

  const fetchFallOffs = async (page = Pagination.DefaultPage, limit = fallOffEntriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(`sales-rep/fall-spike/${id ? id : getUserId()}`, {
        page,
        limit,
        ...(fallOffSearchValue ? { search: fallOffSearchValue } : {}),
        trend: Trend.Fall,
        sortBy: fallOffSortBy || "totalAmount",
        sortOrder: fallOffSortOrder || "ASC",
        ...(customRange ? customRange : {}),
      });
      setFallOffTableData(spikesAndFallOffsTable(data, Trend.Fall, null, onProductClick));
      setFallOffMeta(metaData);
      setIsFall(true);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchSpikes = async (page = Pagination.DefaultPage, limit = spikeEntriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData, monthYear },
      } = await apiClient.get(`sales-rep/fall-spike/${id ? id : getUserId()}`, {
        page,
        limit,
        ...(spikeSearchValue ? { search: spikeSearchValue } : {}),
        trend: Trend.Spike,
        sortBy: spikeSortBy || "totalAmount",
        sortOrder: spikeSortOrder || "DESC",
        ...(spikeMonthYear ? { monthYear: spikeMonthYear } : {}),
      });
      setSpikeTableData(spikesAndFallOffsTable(data, Trend.Spike, monthYear, onProductClick));
      setSpikeMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  useEffect(() => {
    fetchFallOffs();
  }, [fallOffSortBy, fallOffSortOrder, fallOffEntriesPerPage, customRange]);

  useEffect(() => {
    fetchSpikes();
  }, [spikeSortBy, spikeSortOrder, spikeEntriesPerPage, spikeMonthYear]);

  const debounceFetchFallOffs = useAsyncDebounce(fetchFallOffs, 300);

  const debounceFetchSpikes = useAsyncDebounce(fetchSpikes, 300);

  const handleFallOffSearchChange = (value) => {
    setFallOffSearchValue(value);
    debounceFetchFallOffs();
  };

  const handleSpikeSearchChange = (value) => {
    setSpikeSearchValue(value);
    debounceFetchSpikes();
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
      <Card>
        <CardContent>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" mt={2} mb={2}>
            <div />
            <CustomDateFilter onChange={setCustomRange} value={customRange} exclude={["all"]} />
          </MDBox>

          <PaginatedDataTableWithAccordion
            name="Fall-Off History"
            table={fallOffTableData}
            showTotalEntries={true}
            isSorted={true}
            onSortChange={handleFallOffSortChange}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setFallOffEntriesPerPage(value)}
            canSearch={true}
            fetchData={fetchFallOffs}
            meta={fallOffMeta}
            onSearch={handleFallOffSearchChange}
            searchValue={fallOffSearchValue}
            isExpandable={!isSpike}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
          />
        </CardContent>
      </Card>

      <Card ref={ref} sx={{ mt: 3 }}>
        <CardContent>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" mt={2} mb={2}>
            <div />
            <CustomDatePicker mode="month-year" onChange={(val) => setSpikeMonthYear(val)} />
          </MDBox>

          <PaginatedDataTableWithAccordion
            name="Upcoming Spikes"
            table={spikeTableData}
            showTotalEntries={true}
            isSorted={true}
            onSortChange={handleSpikeSortChange}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setSpikeEntriesPerPage(value)}
            canSearch={true}
            fetchData={fetchSpikes}
            meta={spikeMeta}
            onSearch={handleSpikeSearchChange}
            searchValue={spikeSearchValue}
            onColumnClick={{
              columns: Object.keys(columnRedirects),
              handler: handleColumnClick,
            }}
            isExpandable={isSpike}
          />
        </CardContent>
      </Card>
    </>
  );
};

export default SalesRepSpikesAndFallOffs;
