import { Name, Price } from "helper";

export const brandProductsTableData = (data) => {
  return {
    columns: [
      { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
      {
        Header: "SKU",
        accessor: "sku",
        align: "center",
        disableSortBy: false,
      },
      { Header: "Units Sold", accessor: "unitsSold", align: "center", disableSortBy: false },
      {
        Header: "orders",
        accessor: "orders",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "$ Sales",
        accessor: "sales",
        align: "center",
        disableSortBy: false,
      },
    ],
    rows: data?.map((item) => ({
      id: item?.id,
      productName: <Name name={item?.productName || "N/A"} />,
      sku: <Name name={item?.sku || "N/A"} />,
      unitsSold: <Name name={item?.unitsSold || 0} />,
      orders: <Name name={item?.orders || 0} />,
      sales: <Price price={item?.sales || 0} />,
    })),
  };
};
