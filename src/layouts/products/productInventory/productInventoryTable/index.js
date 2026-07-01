import { Name } from "helper";
import { Button } from "helper/Button";
import MDBox from "components/MDBox";

export const tableInventoryData = (
  productInventory,
  handleOpenEditInventoryModal,
  handleOpenDeleteConfirmation
) => {
  const columns = [
    { Header: "Sale Unit", accessor: "saleUnit", align: "center", disableSortBy: true },
    { Header: "Par Value", accessor: "parValue", align: "center", disableSortBy: true },
    { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: true },
    { Header: "Actions", accessor: "actions", align: "center", disableSortBy: true },
  ];

  return {
    columns,
    rows: productInventory?.map((inventory) => ({
      saleUnit: <Name name={inventory?.salesUnit?.name} />,
      parValue: <Name name={inventory?.parValue} />,
      quantity: <Name name={inventory?.quantity} />,
      actions: (
        <MDBox display="flex" justifyContent="space-between" gap={2}>
          <Button
            title="Edit"
            color="success"
            handleClick={() => handleOpenEditInventoryModal(inventory)}
          />
          <Button
            title="Delete"
            color="error"
            handleClick={() => handleOpenDeleteConfirmation(inventory)}
          />
        </MDBox>
      ),
    })),
  };
};
