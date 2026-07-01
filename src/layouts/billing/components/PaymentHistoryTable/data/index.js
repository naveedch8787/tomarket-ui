import { Name } from "helper";

export const tablePaymentHistoryData = (paymentHistory = []) => {
  const columns = [
    { Header: "DESCRIPTION", accessor: "description", align: "left" },
    { Header: "AMOUNT", accessor: "amount", align: "left" },
    { Header: "STATUS", accessor: "status", align: "left" },
    { Header: "DATE", accessor: "date", align: "left" },
  ];

  const rows = paymentHistory?.map((payment) => ({
    amount: <Name name={payment?.amount ?? "N/A"} />,
    description: <Name name={payment?.description ?? "N/A"} />,
    status: <Name name={payment?.status ?? "N/A"} />,
    date: <Name name={payment?.date ?? "N/A"} />,
  }));

  return { columns, rows };
};
