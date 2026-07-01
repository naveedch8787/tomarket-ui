import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import MDBox from "components/MDBox";
import { Tooltip } from "@mui/material";
import { Name, Price, Trend, getMonthLabels, getFallOffSpikeStyling, normalizeDate } from "helper";
import { useNavigate } from "react-router-dom";

export const spikesAndFallOffsTable = (
  data,
  trendMode,
  monthYear = null,
  onProductClick = null
) => {
  const isFall = trendMode === Trend.Fall;
  const { style, tooltip } = getFallOffSpikeStyling(isFall, "customer");
  const IconComponent = isFall ? TrendingDownIcon : TrendingUpIcon;

  const columns = [
    {
      Header: "Customer Name",
      accessor: "customerName",
      align: "center",
    },
    {
      Header: "Product Name",
      accessor: "productName",
      align: "center",
    },
    {
      Header: isFall ? "% Lost" : "% Gained",
      accessor: "percentage",
      align: "center",
    },
    {
      Header: isFall ? "$ Amount" : "$ Amount Gained",
      accessor: "totalAmount",
      align: "center",
    },
    {
      Header: isFall ? "Fall-Off Date" : "Spike Date",
      accessor: "dateOf",
      align: "center",
      disableSortBy: true,
    },
  ];

  return {
    columns,
    rows: data?.map((item) => {
      return {
        productId: item?.productId,
        customerId: item?.customerId,
        customerName: <Name name={item?.customerName || "N/A"} />,
        productName: (
          <MDBox
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onProductClick?.(item);
            }}
          >
            <Name name={item?.productName || "N/A"} />
          </MDBox>
        ),
        percentage: <Name name={`${item?.percentage || 0}%`} />,
        totalAmount: (
          <MDBox display="flex" alignItems="center" justifyContent="center" gap={1}>
            <Tooltip title={tooltip}>
              <IconComponent sx={style} />
            </Tooltip>

            <Price price={`${item.totalAmount}`} />
          </MDBox>
        ),
        dateOf: (
          <Name
            name={
              item?.date
                ? normalizeDate(item?.date)
                : monthYear
                ? getMonthLabels(monthYear).current
                : "N/A"
            }
          />
        ),
      };
    }),
  };
};
