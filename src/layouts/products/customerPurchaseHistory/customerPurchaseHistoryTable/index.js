import { Name } from "helper";

export const customerPurchaseHistoryTable = (data) => {
  const columns = [
    { Header: "Customer", accessor: "displayName", align: "left", disableSortBy: false },
    { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
  ];

  return {
    columns,
    rows: data?.map((item) => {
      return {
        id: item?.customerId,
        displayName: <Name name={item?.displayName || "N/A"} />,
        quantity: <Name name={item?.quantity || 0} />,
      };
    }),
  };
};
