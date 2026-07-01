import { Chart as ChartJS, LinearScale, PointElement, Tooltip, Legend, Title } from "chart.js";
import { useMemo } from "react";
import { useState, useRef } from "react";
import { Bubble } from "react-chartjs-2";
import zoomPlugin from "chartjs-plugin-zoom";
import MDButton from "components/MDButton";
import { useNavigate } from "react-router-dom";
import MDBox from "components/MDBox";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { customerLabelsIcons } from "helper";

ChartJS.register(LinearScale, PointElement, Tooltip, Legend, Title, zoomPlugin);

const clampValue = (value) => {
  if (value === null || isNaN(value)) return 0;
  return Math.max(-100, Math.min(100, value));
};

const stringToColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const r = (hash >> 24) & 0xff;
  const g = (hash >> 16) & 0xff;
  const b = (hash >> 8) & 0xff;
  return `rgba(${Math.abs(r)}, ${Math.abs(g)}, ${Math.abs(b)}, 0.5)`;
};

const minRadius = 5;
const maxRadius = 30;
const stepSize = 25;
const buffer = 10;

const CustomerBubbleChart = ({ customerData, isZoomEnabled }) => {
  if (!customerData) return null;
  const chartRef = useRef(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [clickedCustomers, setClickedCustomers] = useState([]);
  const navigate = useNavigate();

  const { chartData, options } = useMemo(() => {
    const maxSales = Math.max(...customerData.map((c) => c.currentMonthTotalSales || 0)) || 1;

    const chartData = {
      datasets: customerData?.map((customer) => {
        const safeSales = Math.max(1, customer.currentMonthTotalSales || 1);
        const logSales = Math.log10(safeSales);
        const logMax = Math.log10(Math.max(1, maxSales));
        const normalized = logSales / logMax;
        return {
          label: customer?.customerName,
          data: [
            {
              x: clampValue(customer?.monthOverMonthChangePercentage),
              y: clampValue(customer?.yearOverYearChangePercentage),
              r: minRadius + normalized * (maxRadius - minRadius),
              customer: {
                id: customer?.customerId,
                name: customer?.customerName,
                customerLabel: customer?.customerLabel,
              },
            },
          ],
          backgroundColor: stringToColor(customer?.customerName || "unknown"),
        };
      }),
    };

    const maxGrowth = Math.max(
      ...customerData.flatMap((c) => [
        Math.abs(c.monthOverMonthChangePercentage ?? 0),
        Math.abs(c.yearOverYearChangePercentage ?? 0),
      ])
    );

    const range = Math.max(50, Math.min(Math.ceil(maxGrowth + buffer), 100));

    const options = {
      responsive: true,
      interaction: {
        mode: "nearest",
        intersect: true,
      },
      onHover: (event, elements) => {
        event.native.target.style.cursor = elements.length ? "pointer" : "default";
      },
      onClick: (event, elements, chart) => {
        const points = chart.getElementsAtEventForMode(
          event,
          "nearest",
          { intersect: true },
          false
        );
        if (!points.length) return;

        const customers = points.map((p) => {
          const dataset = chart.data.datasets[p.datasetIndex];
          const point = dataset.data[p.index];
          return { id: point?.customer?.id, name: point?.customer?.name };
        });

        if (customers.length > 1) {
          setClickedCustomers(customers);
          setOpenDialog(true);
        } else {
          navigate(customers[0]?.id ? `/customers/${customers[0]?.id}` : `/customers`);
        }
      },
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: `Customer Performance:`,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const point = context.raw;
              const label = point.customer?.customerLabel
                ? customerLabelsIcons[point.customer?.customerLabel]?.icon
                : "";
              return `${point.customer?.name} ${label} — MoM: ${point.x.toFixed(
                2
              )}% | YoY: ${point.y.toFixed(2)}%`;
            },
          },
        },
        zoom: {
          zoom: {
            wheel: {
              enabled: isZoomEnabled,
              speed: 0.05,
            },
            pinch: {
              enabled: isZoomEnabled,
              speed: 0.8,
            },
            mode: "xy",
          },
          pan: {
            enabled: isZoomEnabled,
            mode: "xy",
          },
          limits: {
            x: { min: -200, max: 200, minRange: 20, maxRange: 400 },
            y: { min: -200, max: 200, minRange: 20, maxRange: 400 },
          },
        },
      },

      scales: {
        x: {
          min: -range - stepSize,
          max: range + stepSize,
          title: {
            display: true,
            text: "MoM Growth (%)",
          },
          ticks: {
            stepSize: stepSize,
            callback: (value) => {
              if (value > 100 || value < -100) return "";
              return `${parseFloat(value).toFixed(2)}%`;
            },
          },
          grid: {
            color: (ctx) => (ctx.tick.value === 0 ? "black" : "rgba(0,0,0,0.1)"),
          },
        },
        y: {
          min: -range - stepSize,
          max: range + stepSize,
          title: {
            display: true,
            text: "YoY Growth (%)",
          },
          ticks: {
            stepSize: stepSize,
            callback: (value) => {
              if (value > 100 || value < -100) return "";
              return `${parseFloat(value).toFixed(2)}%`;
            },
          },
          grid: {
            color: (ctx) => (ctx.tick.value === 0 ? "black" : "rgba(0,0,0,0.1)"),
          },
        },
      },
    };

    return { chartData, options };
  }, [customerData, isZoomEnabled]);

  return (
    <>
      <MDBox display="flex" flexDirection="column" alignItems="center">
        <Bubble ref={chartRef} data={chartData} options={options} />
        <MDBox width="100%" display="flex" justifyContent="flex-start" mb={2} ml={4}>
          <MDButton
            variant="gradient"
            color="success"
            size="large"
            disabled={!isZoomEnabled}
            sx={{
              fontSize: "rem",
              fontWeight: "bold",
              padding: "10px 24px",
              textTransform: "none",
            }}
            onClick={() => chartRef.current?.resetZoom()}
          >
            Reset Zoom
          </MDButton>
        </MDBox>
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle sx={{ fontSize: "1.25rem" }}>Customers</DialogTitle>
          <DialogContent>
            <List>
              {clickedCustomers.map((customer) => (
                <ListItemButton
                  key={customer?.id}
                  onClick={() => {
                    navigate(customer?.id ? `/customers/${customer?.id}` : `/customers`);
                    setOpenDialog(false);
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.21)",
                    },
                  }}
                >
                  <ListItemText
                    primaryTypographyProps={{
                      fontSize: "0.99rem",
                      color: "text.primary",
                      fontWeight: 370,
                    }}
                    primary={customer?.name}
                  />
                </ListItemButton>
              ))}
            </List>
          </DialogContent>
        </Dialog>
      </MDBox>
    </>
  );
};

export default CustomerBubbleChart;
