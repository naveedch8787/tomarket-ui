import { Price, Name } from "helper";

const topCustomersData = [
  {
    id: 1,
    displayName: "Healthy Foods Market",
    totalOrders: 24,
    totalRevenue: 12500,
    lastOrderDate: "2025-05-15",
  },
  {
    id: 2,
    displayName: "Natural Grocers",
    totalOrders: 18,
    totalRevenue: 9800,
    lastOrderDate: "2025-05-10",
  },
];

export const brandTopCustomersTable = () => {
  const columns = [
    { Header: "Customer", accessor: "customer", align: "left" },
    { Header: "Total Orders", accessor: "totalOrders", align: "center" },
    { Header: "Total Revenue", accessor: "totalRevenue", align: "center" },
    { Header: "Last Order Date", accessor: "lastOrderDate", align: "center" },
  ];

  const rows = topCustomersData?.map((item) => ({
    id: item?.id,
    customer: <Name name={item?.displayName} />,
    totalOrders: <Name name={item?.totalOrders} />,
    totalRevenue: <Price price={item?.totalRevenue} />,
    lastOrderDate: <Name name={item?.lastOrderDate} />,
  }));

  return { columns, rows };
};
