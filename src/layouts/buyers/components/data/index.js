import { useState } from "react";
import { IconButton, Switch } from "@mui/material";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

import MDBox from "components/MDBox";
import MDAvatar from "components/MDAvatar";
import MDTypography from "components/MDTypography";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { Name, Price, normalizeDate } from "helper";

const buyersData = (tableColumns, tableData, handleShowOnMapToggle) => {
  const Logo = ({ name = "N/A" }) => (
    <MDBox display="flex" alignItems="left" lineHeight={1}>
      <MDAvatar src={name} size="sm" />
    </MDBox>
  );

  const TrendBadge = ({ trend }) => {
    const trends = trend.split(" ");
    const arrow = trends[0];
    const previousSale = trends[1];
    return (
      <MDBox display="flex" alignItems="center">
        <MDTypography
          variant="h6"
          component="h4"
          fontWeight="small"
          color={arrow === "Down" ? "error" : "success"}
        >
          {arrow === "Down" ? "-" + previousSale : "+" + previousSale}
        </MDTypography>
        {arrow === "Down" ? (
          <IconButton sx={{ padding: 0 }}>
            <ArrowDownwardIcon sx={{ height: "20px" }} color="error" />
          </IconButton>
        ) : (
          <IconButton sx={{ padding: 0 }}>
            <ArrowUpwardIcon sx={{ height: "20px" }} color="success" />
          </IconButton>
        )}
      </MDBox>
    );
  };

  const SkuDropdown = ({ row, onChange }) => {
    const [open, setOpen] = useState(false);

    const handleToggle = () => {
      setOpen(!open);
    };

    const handleSelect = (event) => {
      const selectedIndex = event.target.value;
      const selectedSku = row.skusPurchased[selectedIndex];
      const selectedAverageQuantity = row.averageQuantity[selectedIndex] || 0;
      onChange(row.id, selectedSku, selectedAverageQuantity);
    };

    return (
      <div onClick={handleToggle} style={{ display: "inline-block", position: "relative" }}>
        <ArrowDropDownIcon
          style={{
            position: "absolute",
            top: "50%",
            transform: "translateY(-50%)",
            right: 0,
            cursor: "pointer",
          }}
        />
        <Select
          open={open}
          onClose={() => setOpen(false)}
          onOpen={() => setOpen(true)}
          value={row?.skusPurchased?.indexOf(row?.selectedSku) || 0}
          onChange={handleSelect}
          fullWidth
        >
          {row.skusPurchased.map((sku, index) => (
            <MenuItem key={sku} value={index}>
              {sku}
            </MenuItem>
          ))}
        </Select>
      </div>
    );
  };

  const updateSkuAndQuantity = (rowId, newSku, newAverageQuantity = 0) => {
    tableData?.map((row) => {
      if (row.id === rowId) {
        return {
          ...row,
          selectedSku: newSku,
          selectedAverageQuantity: newAverageQuantity,
        };
      }
      return row;
    });
  };

  const ToggleSwitch = ({ row, onChange }) => {
    const handleChange = (event) => {
      onChange(row.id, event.target.checked);
    };

    return <Switch checked={row.showOnMap} onChange={handleChange} color="primary" />;
  };

  const updateShowOnMap = async (rowId, value) => handleShowOnMapToggle(rowId, value);

  const allColumns = {
    id: {},
    logo: { Header: "Logo", accessor: "logo", align: "left" },
    businessName: {
      Header: "Business Name",
      accessor: "businessName",
      align: "left",
      disableSortBy: false,
    },
    restaurantType: {
      Header: "Restaurant Type",
      accessor: "restaurantType",
      align: "center",
      disableSortBy: true,
    },
    skuPurchased: {
      Header: "SKU Purchased",
      accessor: "skuPurchased",
      align: "center",
      disableSortBy: true,
    },
    averageQuantity: {
      Header: "Average Quantity",
      accessor: "averageQuantity",
      align: "center",
      disableSortBy: true,
    },
    averageWeeklySales: {
      Header: "Average Weekly Sales",
      accessor: "averageWeeklySales",
      align: "center",
      disableSortBy: true,
    },
    weeklyTrend: {
      Header: "Weekly Trend",
      accessor: "weeklyTrend",
      align: "center",
      disableSortBy: true,
    },
    monthlyTrend: {
      Header: "Monthly Trend",
      accessor: "monthlyTrend",
      align: "center",
      disableSortBy: true,
    },
    displayName: {
      Header: "Business Name",
      accessor: "displayName",
      align: "left",
      disableSortBy: false,
    },
    email: {
      Header: "Email",
      accessor: "email",
      align: "center",
      disableSortBy: true,
    },
    showOnMap: {
      Header: "Show on Map",
      accessor: "showOnMap",
      align: "center",
      disableSortBy: true,
    },
    mostOrderedProduct: {
      Header: "Most Ordered Product",
      accessor: "mostOrderedProduct",
      align: "center",
      disableSortBy: false,
    },
    noOfOrders: {
      Header: "No Of Orders",
      accessor: "noOfOrders",
      align: "center",
      disableSortBy: false,
    },
    productQuantity: {
      Header: "Quantity",
      accessor: "productQuantity",
      align: "center",
      disableSortBy: false,
    },

    distributorName: {
      Header: "Distributor Name",
      accessor: "distributorName",
      align: "center",
      disableSortBy: false,
    },
    repName: { Header: "Sales Rep", accessor: "repName", align: "center", disableSortBy: false },
    date: {
      Header: "Date",
      accessor: "date",
      align: "center",
      disableSortBy: true,
    },
    unitsSoldLastWeek: {
      Header: "Units Sold Last Week",
      accessor: "unitsSoldLastWeek",
      align: "center",
      disableSortBy: true,
    },
    unitsSoldLastMonth: {
      Header: "Units Sold Last Month",
      accessor: "unitsSoldLastMonth",
      align: "center",
      disableSortBy: true,
    },
  };

  const filteredColumns = Object.values(allColumns)?.filter((column) =>
    tableColumns?.includes(column.accessor)
  );

  const renderBuyersComponent = (column, row) => {
    const componentsMap = {
      logo: () => <Logo name={"https://via.placeholder.com/40"} />,
      businessName: () => <Name name={row?.businessName} />,
      displayName: () => <Name name={row?.displayName} />,
      productId: () => row?.productId,
      salesRepId: () => row?.salesRepId,
      mostOrderedProduct: () => <Name name={row?.mostOrderedProduct} />,
      noOfOrders: () => <Name name={row?.noOfOrders} />,
      date: () => <Name name={row?.date} />,
      productQuantity: () => <Name name={row?.productQuantity} />,
      distributorName: () => <Name name={row?.distributorName} />,
      unitsSoldLastWeek: () => <Name name={row?.unitsSoldLastWeek} />,
      unitsSoldLastMonth: () => <Name name={row?.unitsSoldLastMonth} />,
      email: () => <Name name={row?.email} />,
      distributor: () => <Name name={row?.distributor} />,
      repName: () => <Name name={row?.repName || "Unassigned"} />,
      restaurantType: () => <Name name={row?.restaurantType} />,
      skuPurchased: () => <SkuDropdown row={row} onChange={updateSkuAndQuantity} />,
      averageQuantity: () => <Name name={row?.selectedAverageQuantity || 0} />,
      averageWeeklySales: () => <Name name={row?.averageWeeklySales} />,
      weeklyTrend: () => <TrendBadge trend={row?.weeklyTrend} />,
      monthlyTrend: () => <TrendBadge trend={row?.monthlyTrend} />,
      showOnMap: () => <ToggleSwitch row={row} onChange={updateShowOnMap} />,
    };
    return componentsMap[column] ? componentsMap[column]() : null;
  };

  const subColumns = [
    { Header: "Product Name", accessor: "productName", align: "left" },
    {
      Header: "Quantity",
      accessor: "quantity",
      align: "left",
    },
    {
      Header: "Total Sales Value",
      accessor: "totalSalesValue",
      align: "left",
    },
    { Header: "Most Recent Order Date", accessor: "mostRecentOrderDate", align: "left" },
    { Header: "Top Sales Rep", accessor: "salesRepName", align: "left" },
  ];

  const subRows = (customer) =>
    customer?.topProducts?.map((product) => ({
      productId: product?.productId,
      salesRepId: product?.salesRepId,
      productName: <Name name={product?.productName || "N/A"} />,
      quantity: <Name name={product?.quantity || "N/A"} />,
      totalSalesValue: <Price price={product?.totalSalesValue || 0} />,
      mostRecentOrderDate: <Name name={normalizeDate(product?.mostRecentOrderDate) || "N/A"} />,
      salesRepName: <Name name={product?.salesRepName || "N/A"} />,
    })) ?? [];

  return {
    columns: filteredColumns,
    rows: tableData?.map((row) => {
      return tableColumns?.reduce((acc, column) => {
        acc[column] = renderBuyersComponent(column, row);
        acc["id"] = row.id;
        return acc;
      }, {});
    }),
    subRows,
    subColumns,
  };
};

export default buyersData;
