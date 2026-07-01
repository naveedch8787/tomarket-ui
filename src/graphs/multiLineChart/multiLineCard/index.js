import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

const oliveShades = [
  "#556B2F",
  "#6B8E23",
  "#808000",
  "#9ACD32",
  "#4B5320",
  "#6B8E23",
  "#556B2F",
  "#8FBC8F",
  "#A9A9A9",
  "#6B8E23",
];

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

const fillMissingMonths = (data) => {
  const productNames = [...new Set(data.flatMap(({ sales }) => Object.keys(sales)))];

  return Array.from({ length: 12 }, (_, i) => {
    const monthIndex = i + 1;
    const existingMonth = data.find(({ month }) => month === monthIndex);

    const monthData = { month: monthMap[i] };

    productNames.forEach((productName) => {
      monthData[productName] =
        existingMonth && existingMonth.sales[productName] !== undefined
          ? Number(existingMonth.sales[productName]) || 0
          : 0;
    });

    return monthData;
  });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload?.length) {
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
        {payload?.map(({ dataKey, value }, index) => {
          const maxLength = 30;
          const lastChars = 10;
          let displayName = dataKey;

          if (dataKey.length > maxLength) {
            const firstPart = dataKey.substring(0, maxLength - lastChars - 3);
            const lastPart = dataKey.substring(dataKey.length - lastChars);
            displayName = `${firstPart}...${lastPart}`;
          }

          return (
            <MDTypography key={index} variant="body2" style={{ wordBreak: "break-word" }}>
              <strong>{displayName}</strong>: {value}
            </MDTypography>
          );
        })}
      </MDBox>
    );
  }
  return null;
};

const MultilineCard = ({ data }) => {
  const chartData = fillMissingMonths(data);

  return (
    <MDBox style={styles?.container}>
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
              value: "Quantity",
              angle: -90,
              position: "insideLeft",
              dx: -10,
              dy: 10,
            }}
            tick={{ fontSize: 12 }}
            tickCount={
              Math.ceil(
                Math.max(...chartData?.map((d) => Math.max(...Object.values(d).slice(1)))) / 10
              ) + 1
            }
            domain={[0, (dataMax) => Math.ceil(dataMax / 10) * 10]}
            interval="preserveStartEnd"
          />
          <Tooltip content={<CustomTooltip />} />
          {Object.keys(chartData[0])
            .filter((key) => key !== "month")
            .map((productName, index) => (
              <Line
                key={productName}
                type="monotone"
                dataKey={productName}
                stroke={oliveShades[index % oliveShades.length]}
                strokeWidth={2}
                activeDot={{ r: 6 }}
                name={productName}
              />
            ))}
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

export default MultilineCard;
