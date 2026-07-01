import { Name, Price, normalizeDate } from "helper";

export const brandCustomersTableData = (data) => {
  return {
    columns: [
      { Header: "Business Name", accessor: "customerName", align: "left", disableSortBy: false },
      {
        Header: "Last Order Date",
        accessor: "lastOrderDate",
        align: "center",
        disableSortBy: false,
      },
      { Header: "Orders", accessor: "noOfOrders", align: "center", disableSortBy: false },
      {
        Header: "Quantity",
        accessor: "quantity",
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
      customerId: item?.id,
      productId: item?.productId,
      customerName: <Name name={item?.customerName || "N/A"} />,
      lastOrderDate: <Name name={normalizeDate(item?.lastOrderDate) || "N/A"} />,
      noOfOrders: <Name name={item?.noOfOrders || 0} />,
      quantity: <Name name={item?.quantity || 0} />,
      sales: <Price price={item?.sales || 0} />,
    })),
  };
};
