import { Name, normalizeDate } from "helper";

export const tableExternalOrderData = (externalOrders) => {
  return {
    columns: [
      { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
      {
        Header: "Customer Name",
        accessor: "customerName",
        align: "left",
        disableSortBy: false,
      },
      { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
      { Header: "Order Date", accessor: "orderDate", align: "center", disableSortBy: false },
    ],
    rows: externalOrders?.map((externalOrder) => ({
      id: externalOrder?.id,
      customerId: externalOrder?.customerId,
      productId: externalOrder?.productId,
      productName: <Name name={externalOrder?.productName} />,
      customerName: <Name name={externalOrder?.customerName} />,
      quantity: <Name name={externalOrder?.quantity} />,
      orderDate: <Name name={normalizeDate(externalOrder?.orderDate)} />,
    })),
  };
};
