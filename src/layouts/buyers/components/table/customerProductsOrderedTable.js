import { Name } from "helper";

export const customersProductsOrderedTableData = (productData = []) => {
  return {
    columns: [
      { Header: "Product", accessor: "displayName", align: "left" },
      { Header: "Total", accessor: "orders", align: "center" },
      { Header: "Sales Rep", accessor: "repName", align: "center" },
    ],

    rows: productData?.map((product) => ({
      id: product?.id,
      displayName: <Name name={product?.displayName || "N/A"} />,
      orders: <Name name={product?.orders ?? 0} />,
      repName: <Name name={product?.repName ?? "N/A"} />,
    })),
  };
};
