import { Name, Price } from "helper";

export const salesRepDataTable = (salesRepData) => {
  return {
    columns: [
      { Header: "Name", accessor: "repName", align: "left" },
      {
        Header: "# of Customers",
        accessor: "totalCustomers",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "Orders Per Month",
        accessor: "totalMonthlyOrders",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "$ Avg Order",
        accessor: "avgOrderAmount",
        align: "center",
        disableSortBy: false,
      },
      { Header: "Back Orders", accessor: "backOrders", align: "center" },
    ],

    rows: salesRepData?.map((row) => {
      return {
        salesRepId: row?.id,
        repName: <Name name={row?.repName || "N/A"} />,
        totalCustomers: <Name name={row?.totalCustomers || 0} />,
        backOrders: <Name name={row?.backOrders || 0} />,
        avgOrderAmount: <Price price={row?.avgOrderAmount || 0} />,
        totalMonthlyOrders: <Name name={row?.totalMonthlyOrders || 0} />,
      };
    }),
  };
};
