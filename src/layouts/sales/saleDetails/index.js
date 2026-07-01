import { Name, Price, normalizeDate } from "helper";

export const productSalesDetailsData = (sales) => {
  return {
    columns: [
      { Header: "Customer Name", accessor: "buyerName", align: "left", disableSortBy: false },
      {
        Header: "Distributor Name",
        accessor: "distributorName",
        align: "left",
        disableSortBy: false,
      },
      { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
      // { Header: "Total Amount", accessor: "totalAmount", align: "center", disableSortBy: false },
      { Header: "Invoice Date", accessor: "invoiceDate", align: "center", disableSortBy: false },
      // { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: true },
    ],
    rows: sales?.map((sale) => ({
      id: sale?.saleId,
      buyerName: <Name name={sale?.buyerName || "N/A"} />,
      distributorName: <Name name={sale?.distributorName || "N/A"} />,
      quantity: <Name name={sale?.quantity || 0} />,
      // totalAmount: <Price price={sale?.totalAmount || 0} />,
      invoiceDate: <Name name={normalizeDate(sale?.invoiceDate) || "N/A"} />,
      // productName: <Name name={sale?.productName || "N/A"} />,
    })),
  };
};
