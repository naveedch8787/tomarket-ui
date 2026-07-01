import { Name } from "helper";

export const salesLineItemsTable = (lineItems) => {
  return {
    columns: [
      { Header: "Name", accessor: "name", align: "left" },
      { Header: "Unit Price", accessor: "unitPrice", align: "center" },
      { Header: "Quantity", accessor: "quantity", align: "center" },
      { Header: "Description", accessor: "description", align: "center" },
    ],
    rows: lineItems?.map((item) => ({
      id: item?.id,
      name: <Name name={item?.name} />,
      unitPrice: <Name name={item?.unitPrice} />,
      quantity: <Name name={item?.quantity} />,
      description: <Name name={item?.description} />,
    })),
  };
};
