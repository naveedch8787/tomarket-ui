import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const colorMap = {
  currentMonth: "rgba(0,0,0,0.7)",
  lastMonth: "rgba(238,12,61,0.7)",
  currentMonthLastYear: "rgba(20,150,236,0.7)",
  timeFrame: "rgba(238,12,61,0.7)",
};

const SpiderChart = ({ rawData = [], viewMode = "amount", timeFrameView = false }) => {
  const labels = rawData?.map((item) => item?.categoryName);

  const getValue = (item, key) => Number(item[key]) || 0;

  const currentMonthData =
    viewMode === "amount"
      ? rawData.map((item) => getValue(item, "currentSales"))
      : rawData.map((item) => getValue(item, "momChangePercent"));

  const lastMonthData =
    viewMode === "amount" ? rawData.map((item) => getValue(item, "lastMonthSales")) : [];

  const currentMonthLastYearData =
    viewMode === "amount"
      ? rawData.map((item) => getValue(item, "currentMonthLastYearSales"))
      : rawData.map((item) => getValue(item, "yoyChangePercent"));

  const timeFrameData =
    viewMode === "amount"
      ? rawData.map((item) => getValue(item, "currentSales"))
      : rawData.map((item) => getValue(item, "currentPeriodChangePercent"));

  const datasets = timeFrameView
    ? [
        {
          label: viewMode === "amount" ? `Selected Period` : `Selected Period(%)`,
          data: timeFrameData || 0,
          colorKey: "timeFrame",
        },
      ]
    : [
        {
          label: viewMode === "amount" ? "Current Month" : "Current Month (%)",
          data: currentMonthData || 0,
          colorKey: "currentMonth",
        },
        ...(viewMode === "amount"
          ? [
              {
                label: "Last Month",
                data: lastMonthData || 0,
                colorKey: "lastMonth",
              },
            ]
          : []),
        {
          label:
            viewMode === "amount" ? "Current Month (Last Year)" : "Current Month (Last Year) (%)",
          data: currentMonthLastYearData || 0,
          colorKey: "currentMonthLastYear",
        },
      ];

  const data = {
    labels,
    datasets: datasets?.map(({ label, data, colorKey }) => ({
      label,
      data,
      colorKey,
      borderColor: colorMap[colorKey] || "rgba(0,0,0,0.3)",
      backgroundColor: (colorMap[colorKey] || "rgba(0,0,0,0.3)").replace("0.7", "0.2"),
      pointBackgroundColor: colorMap[colorKey] || "rgba(0,0,0,0.3)",
      borderWidth: 2,
      pointRadius: 4,
      fill: true,
    })),
  };

  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 30,
          padding: 20,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const idx = context.dataIndex;
            const item = rawData[idx];
            const key = context.dataset.colorKey;

            let amountVal = 0;
            let percentVal = 0;

            if (key === "currentMonth") {
              amountVal = item.currentSales;
              percentVal = item.momChangePercent;
            } else if (key === "lastMonth") {
              amountVal = item.lastMonthSales;
              percentVal = item.yoyChangePercent;
            } else if (key === "currentMonthLastYear") {
              amountVal = item.currentMonthLastYearSales;
              percentVal = item.yoyChangePercent;
            } else if (key === "timeFrame") {
              amountVal = item.currentSales;
              percentVal = item.currentPeriodChangePercent;
            }

            if (viewMode === "amount") {
              return `${context.dataset.label}: $${(amountVal || 0).toLocaleString()}`;
            } else {
              return `${context.dataset.label}: ${(percentVal || 0).toFixed(2)}%`;
            }
          },
        },
      },
    },
    scales: {
      r: {
        suggestedMin: 0,
        ticks: {
          display: false,
          backdropColor: "transparent",
        },
        pointLabels: {
          font: {
            size: 12,
          },
        },
      },
    },
  };

  return <Radar data={data} options={defaultOptions} />;
};

export default SpiderChart;
