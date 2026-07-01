import { Price, Name, normalizeDate } from "helper";

export const tableAccountData = (brands = [], metricView = "sales", brandId) => {
  const subColumns = [
    { Header: "Product Name", accessor: "sProductName", align: "left" },
    {
      Header: metricView === "sales" ? "Total Sales Value" : "Total Units Sold",
      align: "left",
      accessor: metricView === "sales" ? "totalSales" : "totalUnitsSold",
    },
    { Header: "Most Recent Order Date", accessor: "mostRecentOrderDate", align: "left" },
    { Header: "Top Sales Rep", accessor: "topRepName", align: "left" },
  ];

  const subRows = (brand) =>
    brand?.topProducts?.map((product) => ({
      productId: product?.productId,
      brandId,
      salesRepId: product?.salesRepId,
      sProductName: <Name name={product?.productName || "N/A"} />,
      ...(metricView === "sales"
        ? {
            totalSales: <Price price={product?.totalSalesValue ?? 0} />,
          }
        : {
            totalUnitsSold: <Name name={product?.totalUnitsSold || 0} withSymbol={false} />,
          }),
      mostRecentOrderDate: <Name name={normalizeDate(product?.mostRecentOrderDate) || "N/A"} />,
      topRepName: <Name name={product?.repName || "N/A"} />,
    })) ?? [];

  return {
    columns: [
      { Header: "Brand Name", accessor: "brandName", align: "left", disableSortBy: false },
      {
        Header: "# of Connected Distributors",
        accessor: "connectionCount",
        align: "center",
        disableSortBy: false,
      },
      { Header: "Total Products", accessor: "productCount", align: "center", disableSortBy: false },
      { Header: "Contact Name", accessor: "userName", align: "left", disableSortBy: true },
      { Header: "Contact Email", accessor: "email", align: "left", disableSortBy: false },
    ],
    rows: brands?.map((brand) => ({
      id: brand?.id,
      accountId: brand?.accountId,
      brandName: <Name name={brand?.brandName || "N/A"} />,
      connectionCount: <Name name={brand?.connectionCount || 0} />,
      productCount: <Name name={brand?.productCount || 0} />,
      userName: <Name name={brand?.userName || "N/A"} />,
      email: <Name name={brand?.email || "N/A"} />,
    })),
    subColumns,
    subRows,
  };
};
