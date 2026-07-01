import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import MDBox from "components/MDBox";
import { Tooltip } from "@mui/material";
import { Name, Price, Trend, getMonthLabels, getFallOffSpikeStyling, normalizeDate } from "helper";

export const CustomerSpikesFallOffTable = (data, trendMode, { monthYear = null, onIconClick }) => {
  const isFall = trendMode === Trend.Fall;
  const { style, tooltip } = getFallOffSpikeStyling(isFall, "product");
  const IconComponent = isFall ? TrendingDownIcon : TrendingUpIcon;

  const columns = [
    {
      Header: "Product Name",
      accessor: "productName",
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
        id: item?.productId,
        productName: (
          <MDBox display="flex" alignItems="center" gap={1}>
            <Name name={item?.productName || "N/A"} />
            <Tooltip title="View Product Sales Trendline">
              <IconComponent
                sx={style}
                onClick={(e) => {
                  e.stopPropagation();
                  onIconClick && onIconClick(item?.productId);
                }}
                fontSize="small"
              />
            </Tooltip>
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
