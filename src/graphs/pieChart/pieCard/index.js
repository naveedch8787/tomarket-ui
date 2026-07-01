import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip } from "recharts";

const colorPalette = [
  "#D32F2F",
  "#42A5F5",
  "#4CAF50",
  "#FFEB3B",
  "#FF5722",
  "#8BC34A",
  "#556B2F",
  "#808000",
  "#AFDC8F",
];

const generateColors = (length) =>
  Array.from({ length }, (_, i) => colorPalette[i % colorPalette.length]);

const LegendItem = ({ data, colors, isOthers = false, dataKey, isEmpty = false }) => {
  if (isEmpty) {
    return (
      <MDBox display="flex" alignItems="center" marginBottom="8px">
        <MDBox
          style={{
            width: "16px",
            height: "16px",
            marginRight: "8px",
            backgroundColor: "#B0BEC5",
          }}
        ></MDBox>
        <MDTypography variant="caption" color="dark">
          No Data
        </MDTypography>
      </MDBox>
    );
  }
  return isOthers === true ? (
    <MDBox display="flex" alignItems="center" marginBottom="8px">
      <MDBox
        style={{
          width: "16px",
          height: "16px",
          marginRight: "8px",
          backgroundColor: "#B0BEC5", //Gray,
        }}
      ></MDBox>
      <MDTypography variant="caption" color="dark">
        Others: {dataKey === "totalSales" ? `$${data.toFixed(2)}` : `${data} Orders`}
      </MDTypography>
    </MDBox>
  ) : (
    data.map((item, index) => (
      <MDBox key={index} display="flex" alignItems="center" marginBottom="8px">
        <MDBox
          style={{
            width: "16px",
            height: "16px",
            marginRight: "8px",
            backgroundColor: colors[index],
          }}
        ></MDBox>
        <MDTypography variant="caption" color="dark">
          {item?.name}: {item?.displayValue}
        </MDTypography>
      </MDBox>
    ))
  );
};

const PieCard = ({ data = [], width = 300, height = 300, dataKey }) => {
  let chartData = data?.map((item) => ({
    name: item?.buyerName || item?.productName || item?.distributorName,
    value: parseFloat(item[dataKey]) || 0,
    displayValue:
      dataKey === "totalSales"
        ? `$${parseFloat(item[dataKey]).toFixed(2)}`
        : `${parseFloat(item[dataKey])} Orders`,
  }));

  const isEmptyData = chartData?.length === 0 || chartData?.every((item) => item?.value === 0);
  if (isEmptyData) {
    chartData = [{ name: "No Data", value: 1 }];
  }

  const colors = isEmptyData ? ["#B0BEC5"] : generateColors(chartData?.length);

  const sortedData = chartData.sort((a, b) => b?.value - a?.value);
  const topFiveData = sortedData.slice(0, 5);
  const othersData = sortedData.slice(5);

  const othersTotalValue = othersData.reduce((total, item) => total + item?.value, 0);

  const formatTooltip = (value, name) => {
    if (isEmptyData) {
      return ["No Data"];
    }
    if (dataKey === "totalSales") {
      return [`$${value.toFixed(2)}`, name];
    } else {
      const suffix = value === 1 ? "Order" : "Orders";
      return [`${value} ${suffix}`, name];
    }
  };

  return (
    <MDBox
      display="flex"
      flexDirection={{
        xs: "column",
        xl: "column",
        xxl: "row",
      }}
      sx={styles.mediaQueryForCharts}
    >
      <MDBox display="flex" flexDirection="column" alignItems="center" justifyContent="center">
        <RechartsPieChart width={width} height={height}>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            marginBottom="16px"
            outerRadius={140}
            style={styles.pie}
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index]} />
            ))}
          </Pie>
          <Tooltip contentStyle={styles.tooltip} formatter={formatTooltip} />
        </RechartsPieChart>
      </MDBox>

      <MDBox display="flex" flexDirection="column" marginLeft="20px">
        <LegendItem data={topFiveData} colors={colors} dataKey={dataKey} isEmpty={isEmptyData} />
        {othersData?.length > 0 && (
          <MDBox marginTop="16px">
            <LegendItem data={othersTotalValue} isOthers dataKey={dataKey} isEmpty={isEmptyData} />
          </MDBox>
        )}
      </MDBox>
    </MDBox>
  );
};

const styles = {
  tooltip: {
    backgroundColor: "#fff",
    borderRadius: "5px",
    boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.1)",
    padding: "8px",
    zIndex: 9999,
    position: "absolute",
    pointerEvents: "none",
  },
  mediaQueryForCharts: {
    "@media (min-width: 1400px) and (max-width: 1800px)": {
      flexDirection: "column",
    },
  },
};

export default PieCard;
