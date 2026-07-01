import { Name, normalizeDate } from "helper";

export const productBackOrdersTableData = (backOrdersData = []) => {
  return {
    columns: [
      //   { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
      { Header: "Customer Name", accessor: "customerName", align: "center", disableSortBy: false },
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
    rows: backOrdersData?.map((backOrder) => ({
      id: backOrder?.id,
      //   productId: backOrder?.productId,
      customerId: backOrder?.customerId,
      //   productName: <Name name={backOrder?.productName || "N/A"} />,
      customerName: <Name name={backOrder?.customerName || "N/A"} />,
      invoiceDate: (
        <Name name={backOrder?.invoiceDate ? normalizeDate(backOrder?.invoiceDate) : "N/A"} />
      ),
      quantityShort: <Name name={backOrder?.quantityShort || 0} />,
      quantityOrdered: <Name name={backOrder?.quantityOrdered || 0} />,
    })),
  };
};
