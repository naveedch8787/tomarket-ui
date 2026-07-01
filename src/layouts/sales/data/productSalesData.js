import { Name } from "helper";

export const productSalesData = (salesProductData) => {
  const rows = salesProductData?.map((item) => {
    return {
      id: item?.id,
      name: <Name name={item?.name} />,
      totalUnitsSold: <Name name={item?.totalUnitsSold} />,
      ordersCount: <Name name={item?.ordersCount} />,
    };
  });

  const columns = [
    { Header: "Product Name", accessor: "name", align: "left", disableSortBy: false },
    { Header: "Units Sold", accessor: "totalUnitsSold", align: "left", disableSortBy: false },
    { Header: "Orders", accessor: "ordersCount", align: "left", disableSortBy: false },
  ];

  return {
    columns,
    rows,
  };
};
