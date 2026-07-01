import { Name } from "helper";

export const tableAccountData = (distributors) => {
  return {
    columns: [
      {
        Header: "Distributor Name",
        accessor: "distributorName",
        align: "left",
        disableSortBy: false,
      },
      { Header: "State", accessor: "state", align: "left", disableSortBy: false },
      { Header: "Top Sales Rep", accessor: "salesRep", align: "center", disableSortBy: false },
      { Header: "Status", accessor: "status", align: "center", disableSortBy: true },
    ],
    rows: distributors?.map((distributor) => ({
      id: distributor?.id,
      accountId: distributor?.accountId,
      distributorName: <Name name={distributor?.accountName} />,
      state: <Name name={distributor?.state} />,
      salesRep: <Name name={distributor?.salesRepName || "Unassigned"} />,
      status: <Name name={distributor?.status} />,
    })),
  };
};
