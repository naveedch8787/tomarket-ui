import { Name, Price } from "helper";

export const brandSaleRepTableData = (data = []) => {
  return {
    columns: [
      { Header: "Sales Rep Name", accessor: "salesRepName", align: "left", disableSortBy: true },
      {
        Header: "Most Sold Product",
        accessor: "mostSoldProduct",
        align: "center",
        disableSortBy: true,
      },
      { Header: "$ Sales", accessor: "sales", align: "center", disableSortBy: true },
      {
        Header: "Average Order",
        accessor: "averageOrders",
        align: "center",
        disableSortBy: true,
      },
    ],
    rows: data?.map((item) => ({
      salesRepId: item?.salesRepId,
      mostSoldProductId: item?.mostSoldProductId,
      salesRepName: <Name name={item?.salesRepName || "N/A"} />,
      mostSoldProduct: <Name name={item?.mostSoldProduct || "N/A"} />,
      sales: <Price price={item?.totalSales || 0} />,
      averageOrders: <Price price={item?.avgOrderValue || 0} />,
    })),
  };
};
