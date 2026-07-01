import { Name, normalizeDate, Price } from "helper";

export const tableProductData = (products = [], showDistributor = true, isBrand) => {
  const hasBrand = products.some((product) => product?.brandName);

  const columns = [
    { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
    { Header: "SKU", accessor: "sku", align: "center", disableSortBy: false },
    { Header: "Units Sold", accessor: "unitSold", align: "center", disableSortBy: false },
    { Header: "Orders", accessor: "orders", align: "center", disableSortBy: false },
    ...(hasBrand
      ? [{ Header: "Brand", accessor: "brand", align: "center", disableSortBy: true }]
      : []),
    ...(showDistributor
      ? [
          {
            Header: "Distributor",
            accessor: "distributorName",
            align: "center",
            disableSortBy: true,
          },
        ]
      : []),
    ...(isBrand
      ? [
          {
            Header: "Top Sales Rep",
            accessor: "repName",
            align: "center",
          },
        ]
      : []),
  ];

  const subColumns = [
    { Header: "Customer Name", accessor: "customerName" },
    { Header: "Units Sold", accessor: "unitsSold" },
    { Header: "Orders", accessor: "orders" },
    { Header: "Distributor", accessor: "distributorName" },
    { Header: "Top Rep", accessor: "topRepName" },
  ];

  const subRows = (product) =>
    product?.topCustomers?.map((customer) => ({
      salesRepId: customer?.salesRepId,
      distributorId: customer?.distributorId,
      customerId: customer?.customerId,
      customerName: <Name name={customer?.customerName || "N/A"} />,
      unitsSold: <Name name={customer?.unitsSold || 0} />,
      orders: <Name name={customer?.orders || 0} />,
      topRepName: <Name name={customer?.repName || "N/A"} />,
      distributorName: <Name name={customer?.distributorName || "N/A"} />,
    })) ?? [];

  const rows = products.map((product) => ({
    id: product?.id,
    productId: product?.id,
    brandId: product?.brandId,
    distributorId: product?.distributorId,
    productName: <Name name={product?.displayName || "N/A" || "N/A"} />,
    sku: <Name name={product?.sku || "N/A" || "N/A"} />,
    unitSold: <Name name={product?.unitSold ?? 0 ?? 0} />,
    orders: <Name name={product?.orders ?? 0 ?? 0} />,
    brand: hasBrand ? <Name name={product?.brandName || "N/A"} /> : null,
    distributorName:
      product?.type !== "parent" ? <Name name={product?.distributorName || "N/A"} /> : null,
    repName: <Name name={product?.repName || "N/A"} />,
  }));

  return { columns, rows, subColumns, subRows };
};
