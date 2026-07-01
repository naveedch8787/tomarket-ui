import { Checkbox } from "@mui/material";
import { Name } from "helper";

export const tableAvailableBrandsData = (brands, selectedBrands, handleCheckboxChange) => {
  const columns = [
    { accessor: "select", align: "left", disableSortBy: true },
    { Header: "Brand Name", accessor: "brandName", align: "left", disableSortBy: true },
  ];

  return {
    columns,
    rows: brands?.map((brand) => ({
      select: (
        <Checkbox
          color="primary"
          onChange={() => handleCheckboxChange(brand)}
          checked={selectedBrands?.some((item) => item?.name === brand?.name)}
        />
      ),
      brandName: <Name name={brand?.name} />,
    })),
  };
};
