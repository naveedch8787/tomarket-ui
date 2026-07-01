import { Name, normalizeDate, columnSummaryRenderer } from "helper";

export const backOrdersTableData = (backOrdersData = []) => {
  return {
    columns: [
      {
        Header: "Product Name",
        accessor: "productName",
        canExpandCell: true,
        renderExpanded: columnSummaryRenderer("Customer Summary", (item) => ({
          clickKey: "customerName",
          idKey: "customerId",
          idValue: item.customerId,
          label: item.customerName || "N/A",
        })),
      },
      {
        Header: "Customer Name",
        accessor: "customerName",
        canExpandCell: true,
        renderExpanded: columnSummaryRenderer("Product Summary", (item) => ({
          clickKey: "productName",
          idKey: "productId",
          idValue: item.productId,
          label: item.productName || "N/A",
        })),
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
    rows: backOrdersData?.map((backOrder) => ({
      id: backOrder?.id,
      productId: backOrder?.productId,
      customerId: backOrder?.customerId,
      productName: <Name name={backOrder?.productName || "N/A"} />,
      customerName: <Name name={backOrder?.customerName || "N/A"} />,
      invoiceDate: (
        <Name name={backOrder?.invoiceDate ? normalizeDate(backOrder?.invoiceDate) : "N/A"} />
      ),
      quantityShort: <Name name={backOrder?.quantityShort || 0} />,
      quantityOrdered: <Name name={backOrder?.quantityOrdered || 0} />,
    })),
  };
};
