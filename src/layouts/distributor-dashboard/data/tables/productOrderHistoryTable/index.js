import { Name, Price } from "helper";

export const ProductOrderHistoryTable = (data) => {
  const columns = [
    { Header: "Customer Name", accessor: "displayName", align: "left", disableSortBy: false },
    { Header: "# of Orders", accessor: "orderCount", align: "center", disableSortBy: false },
    { Header: "Quantity", accessor: "totalQuantity", align: "center", disableSortBy: false },
    { Header: "Spend Amount", accessor: "totalSpend", align: "center", disableSortBy: false },
  ];

  return {
    columns,
    rows: data?.map((item) => ({
      id: item.id,
      displayName: <Name name={item?.displayName || "N/A"} />,
      orderCount: <Name name={item.orderCount || "0"} />,
      totalQuantity: <Name name={item.totalQuantity || "0"} />,
      totalSpend: <Price price={parseFloat(item.totalSpend || 0)} />,
    })),
  };
};
