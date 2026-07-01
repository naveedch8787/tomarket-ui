import { Name } from "helper";
import { Checkbox } from "@mui/material";
import StatusChip from "helper/statusChip";
import { useNavigate } from "react-router-dom";

export const tableMergedProductData = (products, selectedProducts, handleCheckboxChange) => {
  const columns = [
    { accessor: "select", align: "center", disableSortBy: true },
    { Header: "Child Products", accessor: "childProduct", align: "left", disableSortBy: true },
    { Header: "Inventory Status", accessor: "inventoryStatus", align: "left", disableSortBy: true },
  ];
  const navigate = useNavigate();

  const handleRowClick = (row) => navigate(`/Products/${row?.id}`);

  return {
    columns,
    rows: products?.map((product) => {
      const inventoryStatus = product?.productSaleUnits[0]?.inventoryStatus;
      return {
        id: product?.id,
        select: (
          <Checkbox
            color="primary"
            onChange={() => handleCheckboxChange(product)}
            checked={selectedProducts?.some((item) => item?.name === product?.name)}
          />
        ),
        childProduct: <Name name={product?.name} onClick={() => handleRowClick(product)} />,
        inventoryStatus: <StatusChip status={inventoryStatus} />,
      };
    }),
  };
};
