import { normalizeDate, Name, Price } from "helper";

export const CustomerPurchaseHistoryTable = (data) => {
  const columns = [
    {
      Header: "Customer",
      accessor: "customerName",
      align: "left",
      disableSortBy: false,
    },
    { Header: "Total Quantity", accessor: "totalQuantity", align: "center", disableSortBy: false },
    { Header: "Order Count", accessor: "orderCount", align: "center", disableSortBy: false },
    { Header: "Last Order Date", accessor: "lastOrderDate", align: "center", disableSortBy: false },
    {
      Header: "Avg. Order Quantity",
      accessor: "averageOrderQuantity",
      align: "center",
      disableSortBy: false,
    },
  ];

  return {
    columns,
    rows: data?.map((item) => {
      return {
        customerId: item?.customerId,
        customerName: <Name name={item?.customerName || "N/A"} />,
        totalQuantity: <Price price={item?.totalQuantity ?? 0} withSymbol={false} />,
        orderCount: <Price price={item?.orderCount ?? 0} withSymbol={false} />,
        lastOrderDate: <Name name={normalizeDate(item?.lastOrderDate) || "N/A"} />,
        averageOrderQuantity: <Price price={item?.averageOrderQuantity ?? 0} withSymbol={false} />,
      };
    }),
  };
};
