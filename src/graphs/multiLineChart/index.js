import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MultilineCard from "./multiLineCard";
import Dropdown from "components/Dropdown";
import Grid from "@mui/material/Grid";
import { getYears } from "helper";

const years = getYears();

const ProductSalesMultilineChart = ({ title, data, selectedYear, handleYearChange }) => {
  const [selectedProducts, setSelectedProducts] = useState([]);

  const productNames = [...new Set(data.flatMap(({ sales }) => Object.keys(sales)))].map(
    (product) => ({
      id: product,
      name: product.split(":")[product.split(":").length - 1],
    })
  );

  const productSales = productNames.map((product) => ({
    ...product,
    totalSales: data.reduce((acc, { sales }) => acc + (sales[product.id] || 0), 0),
  }));

  const topProducts = productSales.sort((a, b) => b.totalSales - a.totalSales).slice(0, 10);

  const defaultSelected = topProducts.map((product) => product.id);

  useEffect(() => {
    setSelectedProducts(defaultSelected);
  }, [data]);

  const handleProductChange = (selectedProducts) => {
    setSelectedProducts(selectedProducts);
  };

  const filteredData =
    selectedProducts.length > 0
      ? data.map(({ month, sales }) => ({
          month,
          sales: selectedProducts.reduce((acc, product) => {
            acc[product] = sales[product] || 0;
            return acc;
          }, {}),
        }))
      : data;

  return (
    <Card sx={{ position: "relative" }}>
      <MDBox p={2}>
        <Grid container justifyContent="space-between" alignItems="center">
          <Grid item>
            <MDTypography variant="h6" gutterBottom>
              {title}
            </MDTypography>
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={4} xl={4}>
            <MDBox display="flex" alignItems="center" justifyContent="space-between" gap={2}>
              <Dropdown
                options={productNames}
                selected={selectedProducts}
                onChange={handleProductChange}
                placeholder="Select products"
                multiSelect={true}
                maxSelections={10}
                selectionUnit="products"
              />
              <Dropdown
                options={years}
                value={selectedYear}
                onChange={(selectedOption) => handleYearChange(selectedOption)}
                getOptionLabel={(option) => option?.name}
              />
            </MDBox>
          </Grid>
        </Grid>

        <MultilineCard data={filteredData} />
      </MDBox>
    </Card>
  );
};

ProductSalesMultilineChart.propTypes = {
  title: PropTypes.string.isRequired,
  data: PropTypes.array.isRequired,
  selectedYear: PropTypes.object.isRequired,
  handleYearChange: PropTypes.func.isRequired,
};

export default ProductSalesMultilineChart;
