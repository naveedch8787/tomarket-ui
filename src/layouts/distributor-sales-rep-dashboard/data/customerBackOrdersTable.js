import { Name, normalizeDate } from "helper";

export const customerBackOrdersTableData = (backOrdersData = []) => {
  return {
    columns: [
      { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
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
      productId: backOrder?.productId,
      productName: <Name name={backOrder?.productName || "N/A"} />,
      invoiceDate: (
        <Name name={backOrder?.invoiceDate ? normalizeDate(backOrder?.invoiceDate) : "N/A"} />
      ),
      quantityShort: <Name name={backOrder?.quantityShort || 0} />,
      quantityOrdered: <Name name={backOrder?.quantityOrdered || 0} />,
    })),
  };
};
