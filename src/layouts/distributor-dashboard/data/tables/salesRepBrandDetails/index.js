import { Name, Price } from "helper";

export const salesRepBrandDetailsData = (data) => {
  return {
    columns: [
      { Header: "Brand Name", accessor: "brandName", align: "left", disableSortBy: false },
      {
        Header: "Most Ordered Product",
        accessor: "mostOrderedProduct",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "Highest Selling Customer",
        accessor: "customerName",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "Average Order Amount $",
        accessor: "averageAmount",
        align: "center",
        disableSortBy: false,
      },
      { Header: "$ Sold By Rep", accessor: "totalAmount", align: "center", disableSortBy: false },
    ],
    rows: data?.map((item) => ({
      customerId: item?.customerId,
      productId: item?.productId,
      brandId: item?.brandId,
      brandName: <Name name={item?.brandName || "N/A"} />,
      mostOrderedProduct: <Name name={item?.mostOrderedProduct || "N/A"} />,
      customerName: <Name name={item?.customerName || "N/A"} />,
      averageAmount: <Price price={item?.averageAmount || 0} />,
      totalAmount: <Price price={item?.totalAmount || 0} />,
    })),
  };
};
