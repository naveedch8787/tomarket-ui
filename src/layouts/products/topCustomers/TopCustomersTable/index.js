import { Name, Price, normalizeDate } from "helper";

export const topCustomersTableData = (data) => {
  const columns = [
    { Header: "Customer", accessor: "customerName", align: "left", disableSortBy: true },
    {
      Header: "Total Units Purchased",
      accessor: "unitsSold",
      align: "center",
      disableSortBy: true,
    },
    {
      Header: "Total Sales Value",
      accessor: "totalSalesValue",
      align: "center",
      disableSortBy: true,
    },
    {
      Header: "Last Purchase Date",
      accessor: "lastPurchaseDate",
      align: "center",
      disableSortBy: true,
    },
  ];

  return {
    columns,
    rows: data?.map((item) => {
      return {
        id: item?.customerId,
        customerName: <Name name={item?.customerName || "N/A"} />,
        unitsSold: <Name name={item?.unitsSold || 0} />,
        totalSalesValue: <Price price={item?.totalSalesValue || 0} />,
        lastPurchaseDate: <Name name={normalizeDate(item?.lastPurchaseDate) || "N/A"} />,
      };
    }),
  };
};
