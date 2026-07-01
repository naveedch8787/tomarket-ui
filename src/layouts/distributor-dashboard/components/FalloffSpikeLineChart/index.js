import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent } from "@mui/material";
import { useEffect, useState } from "react";
import apiClient from "api-client";
import { useParams } from "react-router-dom";
import Dropdown from "components/Dropdown";
import MDBox from "components/MDBox";
import { useUser } from "context/userContext";
import { formatDollarAmount } from "helper";
import { useProductSelection } from "context/useProductSelection";
import { format, set } from "date-fns";

export default function FalloffSpikeLineChart({ isSalesRep = false, mode = "weekly" }) {
  const { id } = useParams();
  const {
    scrollToTop,
    selectedProductId: globalSelectedProductId,
    setSelectedProductId: setGlobalSelectedProductId,
    topRef,
  } = useProductSelection();
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [products, setProducts] = useState([]);
  const [chartData, setChartData] = useState([]);
  const { getUserId, getDistributorId } = useUser();
  const params = isSalesRep ? { salesRepId: getUserId() } : { distributorId: getDistributorId() };
  const [numberOfPeriods, setNumberOfPeriods] = useState(4);

  const handleChangeProduct = (product) => {
    setSelectedProductId(product.id);
    setGlobalSelectedProductId(null);
  };

  useEffect(() => {
    if (!globalSelectedProductId) return;

    setSelectedProductId(globalSelectedProductId);

    const timeoutId = setTimeout(() => {
      scrollToTop();
    }, 50);

    return () => clearTimeout(timeoutId);
  }, [globalSelectedProductId]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await apiClient.get(`buyers/${id}/products`, params);
        setProducts(data);
        if (!globalSelectedProductId) {
          setSelectedProductId(data?.[0].id || null);
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const { data } = await apiClient.get(
          `buyers/${id}/product/${selectedProductId}/falloffSpikeTrendLine`,
          { ...params, mode, numberOfPeriods }
        );
        if (data?.currentYear && data?.lastYear) {
          const merged = data.currentYear.map((item, i) => ({
            xAxis: i - numberOfPeriods,
            currentYear: item.totalSales,
            lastYear: data.lastYear?.[i]?.totalSales || 0,
            currentYearDate: item.date,
            lastYearDate: data.lastYear?.[i]?.date || item.date,
          }));
          setChartData(merged);
        }
      } catch (error) {
        console.error(error);
      }
    };
    if (id && selectedProductId) fetchChartData();
  }, [id, selectedProductId, mode, numberOfPeriods]);

  return (
    <Card sx={{ mt: 4, p: 4 }} ref={topRef}>
      <CardContent>
        <MDBox display="flex" justifyContent="space-between" alignItems="center">
          {mode === "weekly" ? <h3>Weekly</h3> : <h3>Monthly </h3>}
          <MDBox display="flex" paddingBottom={3} justifyContent="end" gap={2}>
            {mode === "monthly" ? (
              <Dropdown
                selected={numberOfPeriods}
                options={[
                  { id: 4, name: "4 Months" },
                  { id: 6, name: "6 Months" },
                  { id: 8, name: "8 Months" },
                  { id: 10, name: "10 Months" },
                  { id: 12, name: "12 Months" },
                ]}
                onChange={({ id }) => setNumberOfPeriods(id)}
                placeholder="Select Months"
                fullWidth
              />
            ) : null}
            <Dropdown
              selected={selectedProductId}
              options={products}
              onChange={handleChangeProduct}
              placeholder="Select Product"
              fullWidth
            />
          </MDBox>
        </MDBox>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData} margin={{ top: 20, right: 60, bottom: 20, left: 60 }}>
            <CartesianGrid />
            <XAxis
              dataKey="xAxis"
              tick={({ payload, x, y }) => {
                const value = payload.value;

                let color = "black"; // default color

                if (value < 0) color = "red"; // past
                if (value > 0) color = "green"; // future

                return (
                  <text x={x} y={y + 15} fill={color} textAnchor="middle">
                    {value === 0 ? "Today" : `${mode === "weekly" ? "Week" : ""} ${value}`}
                  </text>
                );
              }}
            />
            <YAxis tickFormatter={(value) => formatDollarAmount(value, true, 0)} />
            <Tooltip
              formatter={(value, name, { payload: { lastYearDate, currentYearDate } }) => {
                const date = name === "Current Year" ? currentYearDate : lastYearDate;
                const dateStr = date.split("T")[0];
                return `${formatDollarAmount(value)} (${format(dateStr, "yyyy")})`;
              }}
              labelFormatter={(label) => {
                const item = chartData.find((d) => d.xAxis === label);
                const dateStr = item.currentYearDate.split("T")[0];
                return format(dateStr, "MMMM d");
              }}
            />
            <Legend />
            <ReferenceLine
              x={chartData.find((_, index) => index === numberOfPeriods)?.xAxis}
              stroke="black"
              strokeWidth={1.1}
            />
            <Line
              type="monotone"
              dataKey="currentYear"
              stroke="#8884d8"
              name="Current Year"
              strokeWidth={1.5}
            />
            <Line
              type="monotone"
              dataKey="lastYear"
              stroke="#82ca9d"
              name="Last Year"
              strokeWidth={1.5}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
