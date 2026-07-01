import { Name, Price, normalizeDate } from "helper";

export const productsTableAccountData = (productsData = []) => {
  const columns = [
    { Header: "Product Name", accessor: "displayName", align: "left", disableSortBy: false },
    { Header: "SKU", accessor: "sku", align: "center", disableSortBy: false },
    { Header: "Units Sold", accessor: "unitSold", align: "center", disableSortBy: false },
    { Header: "Orders", accessor: "orders", align: "center", disableSortBy: false },
    { Header: "Brand", accessor: "brandName", align: "center", disableSortBy: false },
  ];

  const rows =
    productsData?.map((product) => ({
      id: product?.id,
      displayName: <Name name={product?.displayName || "N/A"} />,
      sku: <Name name={product?.sku || "N/A"} />,
      unitSold: <Price price={product?.unitSold || 0} withSymbol={false} />,
      orders: <Price price={product?.orders || 0} withSymbol={false} />,
      brandName: <Name name={product?.brandName || "N/A"} />,
    })) ?? [];

  const subColumns = [
    { Header: "Customer Name", accessor: "customerName" },
    { Header: "Total Units", accessor: "totalUnits" },
    { Header: "Total Sales Value", accessor: "totalSalesValue" },
    { Header: "Last Purchase Date", accessor: "lastPurchaseDate" },
  ];

  const subRows = (customers = []) =>
    customers?.map((customer) => ({
      customerId: customer?.customerId,
      customerName: <Name name={customer?.customerName || "N/A"} />,
      totalUnits: <Price price={customer?.totalUnits || 0} withSymbol={false} />,
      totalSalesValue: <Price price={customer?.totalSalesValue ?? 0} />,
      lastPurchaseDate: <Name name={normalizeDate(customer?.lastPurchaseDate) || "N/A"} />,
    })) ?? [];

  return { columns, rows, subColumns, subRows };
};
