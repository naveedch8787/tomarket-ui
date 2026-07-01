import { normalizeDate, Name, Price } from "helper";

export const customersOrderHistoryTableData = (orderHistoryData = [], isBrand = false) => {
  const columns = [
    { Header: "Product", accessor: "productName", align: "left", disableSortBy: false },
    { Header: "SKU", accessor: "sku", align: "center", disableSortBy: false },
    { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
    ...(!isBrand
      ? [{ Header: "Unit price", accessor: "unitPrice", align: "center", disableSortBy: false }]
      : []),
    { Header: "Order Date", accessor: "invoiceDate", align: "center", disableSortBy: false },
    ...(!isBrand
      ? [
          {
            Header: "Total Amount",
            accessor: "totalAmount",
            align: "center",
            disableSortBy: false,
          },
        ]
      : []),
    { Header: "Distributor", accessor: "distributorName", align: "center" },
    { Header: "Top Sales Rep", accessor: "repName", align: "center" },
  ];

  const subColumns = [
    { Header: "Total Quantity", accessor: "totalQuantity" },
    { Header: "Total Purchases", accessor: "totalOrders" },
    { Header: "Top Distributor", accessor: "distributorName" },
  ];

  const subRows = (productInfo) => {
    if (!productInfo) return [];

    return [
      {
        totalQuantity: <Name name={productInfo?.totalQuantity || 0} />,
        totalOrders: <Name name={productInfo?.totalOrders || 0} />,
        distributorId: productInfo?.distributorId,
        distributorName: <Name name={productInfo?.distributorName || "N/A"} />,
      },
    ];
  };

  const rows = orderHistoryData?.map((item) => ({
    id: item?.id,
    productId: item?.productId,
    salesRepId: item?.salesRepId,
    repName: <Name name={item?.repName || "N/A"} />,
    productName: <Name name={item?.productName || "N/A"} />,
    sku: <Name name={item?.sku || "N/A"} />,
    quantity: <Name name={item?.quantity || 0} />,
    unitPrice: <Price price={item?.unitPrice || 0} />,
    invoiceDate: <Name name={normalizeDate(item?.invoiceDate) || "N/A"} />,
    totalAmount: <Price price={item?.totalAmount || 0} />,
    distributorName: <Name name={item?.distributorName || "N/A"} />,
  }));
  return { columns, rows, subColumns, subRows };
};
