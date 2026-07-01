import {
  Name,
  Price,
  customerIconDescription,
  getFallOffSpikeStyling,
  customerLabelsIcons,
  normalizeDate,
} from "helper";
import MDBox from "components/MDBox";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import { green, red, yellow } from "@mui/material/colors";
import { Tooltip } from "@mui/material";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

export const distributorCustomersData = (customersData = []) => {
  const columns = [
    { Header: "Customer", accessor: "displayName", align: "left" },
    { Header: "Total Sales", accessor: "totalSales", align: "center" },
    { Header: "Average order ($)", accessor: "avgOrderValue", align: "center" },
    {
      Header: "Orders (month to date)",
      accessor: "monthlyOrders",
      align: "center",
      disableSortBy: false,
    },
    {
      Header: "Top Sales Rep",
      accessor: "salesRepName",
      align: "center",
      disableSortBy: false,
    },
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

  const rows = customersData.map((item) => {
    let iconColor;
    if (item?.newCustomerFlag === 0) iconColor = red[500];
    if (item?.newCustomerFlag === 1) iconColor = yellow[600];
    if (item?.newCustomerFlag === 2) iconColor = green[500];

    const fallOff = item?.isFallOff ? getFallOffSpikeStyling(true, "customer") : null;
    const spike = item?.isSpike ? getFallOffSpikeStyling(false, "customer") : null;

    return {
      id: item?.id,
      salesRepId: item?.salesRepId,
      isSpike: item?.isSpike,
      isFallOff: item?.isFallOff,
      displayName: (
        <MDBox display="flex" alignItems="center">
          <Name name={item?.displayName || "N/A"} />
          {item?.newCustomerFlag !== null && (
            <Tooltip title={customerIconDescription[item?.newCustomerFlag]}>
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
          {item?.customerLabel !== null && (
            <Tooltip title={customerLabelsIcons[item?.customerLabel]?.label || "N/A"}>
              <span style={{ marginLeft: "2px" }}>
                {customerLabelsIcons[item?.customerLabel]?.icon}
              </span>
            </Tooltip>
          )}
        </MDBox>
      ),
      totalSales: <Price price={item?.totalSales ?? 0} />,
      avgOrderValue: <Price price={item?.avgOrderValue ?? 0} withSymbol={false} />,
      monthlyOrders: <Price price={item?.monthlyOrders ?? 0} withSymbol={false} />,
      salesRepName: <Name name={item?.salesRepName || "Unassigned"} />,
    };
  });

  return { columns, rows, subColumns, subRows };
};
