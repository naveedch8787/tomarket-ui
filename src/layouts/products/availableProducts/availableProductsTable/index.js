import { Checkbox } from "@mui/material";
import { Name } from "helper";

export const tableAvailableProductData = (products, selectedProducts, handleCheckboxChange) => {
  const columns = [
    { accessor: "select", align: "center" },
    { Header: "Product Name", accessor: "productName", align: "left" },
    { Header: "Description", accessor: "description", align: "center" },
  ];

  return {
    columns,
    rows: products?.map((product) => ({
      select: (
        <Checkbox
          color="primary"
          onChange={() => handleCheckboxChange(product)}
          checked={selectedProducts?.some((item) => item?.name === product?.name)}
        />
      ),
      productName: <Name name={product?.name} />,
      description: <Name name={product?.description} />,
    })),
  };
};
