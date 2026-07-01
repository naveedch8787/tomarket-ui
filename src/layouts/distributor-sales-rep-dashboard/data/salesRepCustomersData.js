import {
  Name,
  Price,
  customerIconDescription,
  customerLabelsIcons,
  getFallOffSpikeStyling,
  normalizeDate,
} from "helper";
import MDBox from "components/MDBox";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import { green, red, yellow } from "@mui/material/colors";
import { Tooltip } from "@mui/material";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

export const salesRepCustomersTableAccountData = (customersData = []) => {
  const columns = [
    { Header: "Customer", accessor: "displayName", align: "left" },
    { Header: "Total Sales ($)", accessor: "totalSales", align: "center" },
    { Header: "Average Order ($)", accessor: "avgOrderValue", align: "center" },
    { Header: "Most Ordered Category", accessor: "mostOrderedCategory", align: "center" },
    { Header: "Orders", accessor: "ordersCount", align: "center" },
    { Header: "WoW Growth", accessor: "wowGrowthPercent", align: "center" },
    { Header: "MoM Growth", accessor: "momGrowthPercent", align: "center" },
    { Header: "YoY Growth", accessor: "yoyGrowthPercent", align: "center" },
  ];

  const subColumns = [
    { Header: "Product Name", accessor: "productName" },
    { Header: "Total Quantity", accessor: "totalQty" },
    { Header: "Total Sales Value", accessor: "totalSalesValue" },
    { Header: "Most Recent Order Date", accessor: "mostRecentOrderDate" },
  ];

  const subRows = (customer) =>
    customer?.topProducts?.map((product) => ({
      productId: product?.productId,
      productName: <Name name={product?.productName || "N/A"} />,
      totalQty: <Price price={product?.totalQty || 0} withSymbol={false} />,
      totalSalesValue: <Price price={product?.totalSalesValue ?? 0} />,
      mostRecentOrderDate: <Name name={normalizeDate(product?.mostRecentOrderDate) || "N/A"} />,
    })) ?? [];

  const rows = customersData.map((customer) => {
    let iconColor;
    if (customer?.newCustomerFlag === 0) iconColor = red[500];
    if (customer?.newCustomerFlag === 1) iconColor = yellow[600];
    if (customer?.newCustomerFlag === 2) iconColor = green[500];

    const fallOff = customer?.isFallOff ? getFallOffSpikeStyling(true, "customer") : null;
    const spike = customer?.isSpike ? getFallOffSpikeStyling(false, "customer") : null;

    return {
      id: customer?.id,
      isSpike: customer?.isSpike,
      isFallOff: customer?.isFallOff,

      displayName: (
        <MDBox display="flex" alignItems="center">
          <Name name={customer?.displayName || "N/A"} />
          {customer?.newCustomerFlag !== null && (
            <Tooltip title={customerIconDescription[customer?.newCustomerFlag]}>
              <AddBusinessIcon fontSize="medium" sx={{ color: iconColor, marginLeft: "10px" }} />
            </Tooltip>
          )}
          {fallOff && (
            <Tooltip title={fallOff.tooltip}>
              <TrendingDownIcon sx={{ ...fallOff.style, fontSize: "25px !important" }} />
            </Tooltip>
          )}
          {spike && (
            <Tooltip title={spike.tooltip}>
              <TrendingUpIcon sx={{ ...spike.style, fontSize: "25px !important" }} />
            </Tooltip>
          )}
          {customer?.customerLabel !== null && (
            <Tooltip title={customerLabelsIcons[customer?.customerLabel]?.label || "N/A"}>
              <span style={{ marginLeft: "2px" }}>
                {customerLabelsIcons[customer?.customerLabel]?.icon}
              </span>
            </Tooltip>
          )}
        </MDBox>
      ),

      totalSales: (
        <Tooltip title={`${customer?.salePercentage ?? 0}%`} arrow>
          <span>
            <Price price={customer?.totalSales || 0} />
          </span>
        </Tooltip>
      ),
      avgOrderValue: <Price price={customer?.avgOrderValue ?? 0} />,
      mostOrderedCategory: <Name name={customer?.mostOrderedCategory || "N/A"} />,
      ordersCount: <Price price={customer?.ordersCount || "N/A"} withSymbol={false} />,
      wowGrowthPercent: (
        <Name name={customer?.wowGrowthPercent ? `${customer.wowGrowthPercent}%` : "0%"} />
      ),
      momGrowthPercent: (
        <Name name={customer?.momGrowthPercent ? `${customer.momGrowthPercent}%` : "0%"} />
      ),
      yoyGrowthPercent: (
        <Name name={customer?.yoyGrowthPercent ? `${customer.yoyGrowthPercent}%` : "0%"} />
      ),
    };
  });

  return { columns, rows, subColumns, subRows };
};
