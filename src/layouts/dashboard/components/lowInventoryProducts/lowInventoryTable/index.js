import { Name } from "helper";

export const tableLowInventoryData = (productInventory) => {
  const columns = [
    { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
    { Header: "Par Value", accessor: "parValue", align: "center", disableSortBy: true },
    { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
    { Header: "Distributor", accessor: "distributor", align: "center", disableSortBy: true },
  ];

  return {
    columns,
    rows: productInventory?.map((inventory) => {
      const productSaleUnit = inventory?.productSaleUnits?.[0];
      return {
        id: inventory?.id,
        productName: <Name name={inventory?.displayName} />,
        parValue: <Name name={productSaleUnit?.parValue} />,
        quantity: <Name name={productSaleUnit?.quantity} />,
        distributor: <Name name={inventory?.distributor?.name} />,
      };
    }),
  };
};
