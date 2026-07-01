import { Name, Price } from "helper";
import MDButton from "components/MDButton";

export const salesRepDataTable = (salesRepData, sendReport) => {
  return {
    columns: [
      { Header: "Name", accessor: "name", align: "left" },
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
        Header: "$ Monthly Total",
        accessor: "monthlyAmount",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "$ Avg Order",
        accessor: "avgOrderAmount",
        align: "center",
        disableSortBy: false,
      },
      { Header: "Back Orders", accessor: "backOrders", align: "center", disableSortBy: true },
      { Header: "Action", accessor: "action", align: "center", disableSortBy: true },
    ],

    rows: salesRepData?.map((row) => {
      return {
        id: row?.id,
        email: row?.email,
        name: <Name name={row?.name} />,
        totalCustomers: <Name name={row?.totalCustomers ?? 0} />,
        monthlyAmount: <Price price={row?.monthlyAmount ?? 0} />,
        backOrders: <Name name={row?.backOrders ?? 0} />,
        avgOrderAmount: <Price price={row?.avgOrderAmount ?? 0} />,
        totalMonthlyOrders: <Name name={row?.totalMonthlyOrders ?? 0} />,
        action: (
          <MDButton
            onClick={(e) => {
              e.stopPropagation();
              sendReport({
                id: row?.id,
                email: row?.email || "",
                name: row?.name || "",
                type: "salesRep",
              });
            }}
            color="success"
            variant="gradient"
            size="small"
            sx={{ fontSize: "9px" }}
          >
            Send Report
          </MDButton>
        ),
      };
    }),
  };
};
