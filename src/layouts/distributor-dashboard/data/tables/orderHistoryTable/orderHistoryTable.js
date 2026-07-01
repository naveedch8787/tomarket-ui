import { columnSummaryRenderer } from "helper";
import { Name, Price, normalizeDate } from "helper";

export const orderHistoryTable = (data) => {
  const columns = [
    {
      Header: "Product Name",
      accessor: "productName",
      canExpandCell: true, // for enabling expand feature
      renderExpanded: columnSummaryRenderer("Customer Summary", (item) => ({
        // this is the sub-table header
        clickKey: "customerName", //for redirection on click - follows mappings specified in useColumnClick hook
        idKey: "customerId",
        idValue: item.customerId,
        label: item.customerName || "N/A",
      })),
    },
    { Header: "SKU", accessor: "sku", align: "center", disableSortBy: false },
    { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
    { Header: "Unit price", accessor: "unitPrice", align: "center", disableSortBy: false },
    { Header: "Order Date", accessor: "orderDate", align: "center", disableSortBy: false },
    { Header: "Total Amount", accessor: "totalAmount", align: "center", disableSortBy: false },
  ];

  return {
    columns,
    rows: data?.map((item) => {
      return {
        id: item?.id,
        productId: item?.product?.id,
        productName: <Name name={item?.product?.name || "N/A"} />,
        sku: <Name name={item?.sku || "N/A"} />,
        quantity: <Name name={item?.quantity || 0} />,
        unitPrice: <Price price={item?.unitPrice || 0} />,
        orderDate: <Name name={normalizeDate(item?.orderDate) || "N/A"} />,
        totalAmount: <Price price={item?.totalAmount || 0} />,
      };
    }),
  };
};
