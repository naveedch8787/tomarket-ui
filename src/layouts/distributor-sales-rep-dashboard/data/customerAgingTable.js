import { Name, Price, normalizeDate } from "helper";

export const customersAgingTableData = (agingData = []) => {
  return {
    columns: [
      {
        Header: "Customer Name",
        accessor: "customerName",
        align: "left",
        disableSortBy: false,
      },
      {
        Header: "Amount Due ($)",
        accessor: "amountDue",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "Last Order Date",
        accessor: "lastOrderDate",
        align: "center",
        disableSortBy: false,
      },
      {
        Header: "Total Amount Due ($)",
        accessor: "totalAmount",
        align: "center",
        disableSortBy: false,
      },
    ],

    rows: agingData?.map((customer) => ({
      id: customer?.id,
      customerId: customer?.customerId,
      customerName: <Name name={customer?.customerName} />,
      amountDue: <Price price={customer?.amountDue} />,
      lastOrderDate: (
        <Name name={customer?.lastOrderDate ? normalizeDate(customer?.lastOrderDate) : "N/A"} />
      ),
      totalAmount: <Price price={customer?.totalAmount} />,
    })),
  };
};
