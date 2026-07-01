import { Chart as ChartJS, LinearScale, PointElement, Tooltip, Legend, Title } from "chart.js";
import { Bubble } from "react-chartjs-2";

ChartJS.register(LinearScale, PointElement, Tooltip, Legend, Title);

const getColorForLabel = (label) => {
  const colors = {
    Patrick: "rgba(238, 12, 61, 0.91)",
    Garrett: "rgba(20, 150, 236, 0.5)",
    Jimmy: "rgba(237, 174, 14, 0.5)",
    John: "rgba(10, 242, 118, 0.93)",
    Elise: "rgba(156, 39, 176, 0.7)",
    AnnMarie: "rgba(255, 152, 0, 0.7)",
    House: "rgba(0, 188, 212, 0.7)",
    Jeff: "rgba(76, 175, 80, 0.7)",
  };
  return colors[label] || "rgba(0,0,0,0.3)";
};

const BubbleChart = ({ datasets }) => {
  const data = {
    datasets: datasets.map(({ label, data }) => ({
      label,
      data,
      backgroundColor: getColorForLabel(label),
    })),
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Customer Performance",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const point = context.raw;
            return `${point.customer}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: (context) => (context.tick.value === 0 ? "black" : "rgba(0,0,0,0.1)"),
        },
        title: {
          display: true,
          text: "X Axis",
        },
      },
      y: {
        title: {
          display: true,
          text: "Y Axis",
        },
        grid: {
          color: (context) => (context.tick.value === 0 ? "black" : "rgba(0,0,0,0.1)"),
        },
      },
    },
  };

  return <Bubble data={data} options={options} />;
};

export default BubbleChart;
