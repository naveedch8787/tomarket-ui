import { Name } from "helper";

export const brandsTableAccountData = (salesRepBrandsData) => {
  return {
    columns: [
      { Header: "Brand Name", accessor: "brandName", align: "left", disableSortBy: false },
      { Header: "$ Sales", accessor: "totalSales", align: "center", disableSortBy: false },
      { Header: "Total Products", accessor: "productCount", align: "center", disableSortBy: false },
    ],
    rows: salesRepBrandsData?.map((brand) => ({
      id: brand?.id,
      brandName: <Name name={brand?.brandName || "N/A"} />,
      productCount: <Name name={brand?.productCount || 0} />,
      totalSales: <Name name={brand?.totalSales || 0} />,
    })),
  };
};
