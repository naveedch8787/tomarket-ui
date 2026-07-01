import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

const monthMap = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const fillMissingMonths = (data, dataKey) => {
  const currentMonth = new Date().getMonth() + 1;

  return Array.from({ length: 12 }, (_, i) => {
    const monthIndex = i + 1;
    const existingMonth = data.find(({ month }) => parseInt(month, 10) === monthIndex);

    return {
      month: monthMap[i],
      [dataKey]: existingMonth
        ? Number(existingMonth[dataKey]) || 0
        : monthIndex <= currentMonth
        ? 0
        : null,
      productName: existingMonth?.productName,
    };
  });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <MDBox
        p={1}
        borderRadius="4px"
        style={{
          backgroundColor: "#fff",
          border: "1px solid #ccc",
        }}
      >
        <MDTypography variant="subtitle2" fontWeight="bold">
          {label}
        </MDTypography>
        <MDTypography variant="body2">Total Quantity: {payload[0].value}</MDTypography>
        {data.productName && (
          <MDTypography variant="body2">Product: {data.productName}</MDTypography>
        )}
      </MDBox>
    );
  }
  return null;
};

const LineCard = ({ data, dataKey, chartType }) => {
  const chartData = fillMissingMonths(data, dataKey);

  const yAxisLabel = chartType === "buyers" ? "No. of Buyers" : "Units Sold";

  return (
    <MDBox style={styles.container}>
      <ResponsiveContainer width="100%" height={350}>
        <RechartsLineChart data={chartData} margin={{ top: 40, right: 40, left: 40, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" vertical horizontal />
          <XAxis
            dataKey="month"
            label={{ value: "Months", position: "insideBottom", dy: 20 }}
            tick={{ fontSize: 12 }}
            interval={0}
          />
          <YAxis
            label={{
              value: yAxisLabel,
              angle: -90,
              position: "insideLeft",
              dx: -10,
              dy: 10,
            }}
            tick={{ fontSize: 12 }}
            tickCount={Math.ceil(Math.max(...chartData.map((d) => d[dataKey] || 0)) / 10) + 1}
            domain={[0, (dataMax) => Math.ceil(dataMax / 10) * 10]}
            interval="preserveStartEnd"
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#556B2F"
            strokeWidth={2}
            activeDot={{ r: 6 }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </MDBox>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: "16px",
    width: "100%",
  },
};

export default LineCard;
