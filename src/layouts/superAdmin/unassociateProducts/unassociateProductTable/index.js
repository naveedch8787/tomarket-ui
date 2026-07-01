import { Checkbox } from "@mui/material";
import { Name } from "helper";

export const tableUnassociatedProductData = (products, selectedProducts, handleCheckboxChange) => {
  const columns = [
    { accessor: "select", align: "left", disableSortBy: true },
    { Header: "Product Name", accessor: "productName", align: "center", disableSortBy: false },
    { Header: "Description", accessor: "description", align: "center", disableSortBy: false },
    { Header: "Source", accessor: "source", align: "center", disableSortBy: true },
  ];

  return {
    columns,
    rows: products?.map((product) => ({
      select: (
        <Checkbox
          color="primary"
          onChange={() => handleCheckboxChange(product)}
          checked={Boolean(selectedProducts.find((item) => item?.name === product?.name))}
          sx={{ ml: 4 }}
        />
      ),
      productName: <Name name={product?.name} />,
      description: <Name name={product?.description} />,
      source: <Name name={product?.source} />,
    })),
  };
};
