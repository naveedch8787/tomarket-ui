import { Name, Price, normalizeDate } from "helper";

export const tableInvoiceData = (invoices) => {
  return {
    columns: [
      { Header: "Customer Name", accessor: "customerName", align: "left", disableSortBy: false },
      { Header: "Total Amount", accessor: "totalAmount", align: "center", disableSortBy: false },
      { Header: "Invoice Date", accessor: "invoiceDate", align: "center", disableSortBy: false },
    ],
    rows: invoices?.map((invoice) => ({
      id: invoice?.id,
      customerName: <Name name={invoice?.customerName || "N/A"} />,
      totalAmount: <Price price={invoice?.totalAmount || 0} />,
      invoiceDate: <Name name={normalizeDate(invoice?.invoiceDate) || "N/A"} />,
    })),
  };
};
