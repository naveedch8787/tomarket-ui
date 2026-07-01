import { Price, Name } from "helper";

const salesTrendsData = [
  {
    period: "May 2025",
    totalSales: 45000,
    orderCount: 120,
    avgOrderValue: 375,
    growthRate: 12,
  },
  {
    period: "April 2025",
    totalSales: 40200,
    orderCount: 115,
    avgOrderValue: 350,
    growthRate: 8,
  },
];

export const brandSalesTrendsTable = () => {
  const columns = [
    { Header: "Period", accessor: "period", align: "left" },
    { Header: "Total Sales", accessor: "totalSales", align: "center" },
    { Header: "Order Count", accessor: "orderCount", align: "center" },
    { Header: "Average Order Value", accessor: "avgOrderValue", align: "center" },
    { Header: "Growth Rate", accessor: "growthRate", align: "center" },
  ];

  const rows = salesTrendsData?.map((item) => ({
    id: item?.period,
    period: <Name name={item?.period} />,
    totalSales: <Price price={item?.totalSales} />,
    orderCount: <Name name={item?.orderCount} />,
    avgOrderValue: <Price price={item?.avgOrderValue} />,
    growthRate: <Name name={`${item?.growthRate}%`} />,
  }));

  return { columns, rows };
};
