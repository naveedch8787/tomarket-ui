import { Name, Price, normalizeDate } from "helper";

export const brandBackOrdersTableData = (data) => {
  return {
    columns: [
      { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
      {
        Header: "Customer Name",
        accessor: "customerName",
        align: "center",
        disableSortBy: false,
      },
      { Header: "Invoice Date", accessor: "invoiceDate", align: "center", disableSortBy: false },
      {
        Header: "Quantity Short",
        accessor: "quantityShort",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "Quantity Ordered",
        accessor: "quantityOrdered",
        align: "center",
        disableSortBy: false,
      },
    ],
    rows: data?.map((item) => ({
      id: item?.id,
      customerId: item?.customerId,
      productId: item?.productId,
      productName: <Name name={item?.productName || "N/A"} />,
      customerName: <Name name={item?.customerName || "N/A"} />,
      invoiceDate: <Name name={normalizeDate(item?.invoiceDate) || "N/A"} />,
      quantityShort: <Name name={item?.quantityShort || 0} />,
      quantityOrdered: <Name name={item?.quantityOrdered || 0} />,
    })),
  };
};
