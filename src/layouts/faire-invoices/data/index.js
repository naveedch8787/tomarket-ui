import { Price, Name, normalizeDate } from "helper";

export const tableFaireInvoiceData = (invoices) => {
  return {
    columns: [
      { Header: "Source", accessor: "source", align: "left", disableSortBy: true },
      { Header: "State", accessor: "state", align: "center", disableSortBy: true },
      { Header: "Total Amount", accessor: "totalAmount", align: "center", disableSortBy: false },
      { Header: "Invoice Date", accessor: "invoiceDate", align: "center", disableSortBy: false },
    ],
    rows: invoices?.map((invoice) => ({
      id: invoice?.id,
      source: <Name name={invoice?.source || "N/A"} />,
      state: <Name name={invoice?.state || 0} />,
      totalAmount: <Price price={parseFloat(invoice?.totalAmount).toFixed(2)} />,
      invoiceDate: <Name name={normalizeDate(invoice?.faireCreatedAt) || "N/A"} />,
    })),
  };
};
