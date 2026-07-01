import { normalizeDate, Name } from "helper";

export const salesData = (salesData) => {
  const rows = salesData.map((item) => {
    return {
      id: item?.saleId,
      productName: <Name name={item?.productName} />,
      buyerName: <Name name={item?.buyerName} />,
      distributor: <Name name={item?.distributorName} />,
      quantity: <Name name={item?.quantity} />,
      invoiceDate: <Name name={normalizeDate(item?.invoiceDate)} />,
    };
  });

  const columns = [
    { Header: "Product Name", accessor: "productName", align: "left" },
    { Header: "Buyer Name", accessor: "buyerName", align: "left" },
    { Header: "Distributor", accessor: "distributor", align: "center" },
    { Header: "Quantity", accessor: "quantity", align: "center" },
    { Header: "Invoice Date", accessor: "invoiceDate", align: "center" },
  ];

  return {
    columns,
    rows,
  };
};
