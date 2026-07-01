import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import MDBox from "components/MDBox";
import { Name, Price, Trend, getMonthLabels, getFallOffSpikeStyling, normalizeDate } from "helper";
import Tooltip from "@mui/material/Tooltip";

export const ProductSpikesFalloffTable = (data, trendMode, monthYear = null) => {
  const isFall = trendMode === Trend.Fall;
  const { style, tooltip } = getFallOffSpikeStyling(isFall, "customer");
  const IconComponent = isFall ? TrendingDownIcon : TrendingUpIcon;

  const columns = [
    {
      Header: "Customer Name",
      accessor: "customerName",
      align: "left",
      disableSortBy: false,
    },
    {
      Header: isFall ? "% Lost" : "% Gained",
      accessor: "percentage",
      align: "center",
      disableSortBy: false,
    },
    {
      Header: isFall ? "$ Amount" : "$ Amount Gained",
      accessor: "totalAmount",
      align: "center",
      disableSortBy: false,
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
        id: item?.id,
        customerId: item?.customerId,
        customerName: <Name name={item?.customerName || "N/A"} />,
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
