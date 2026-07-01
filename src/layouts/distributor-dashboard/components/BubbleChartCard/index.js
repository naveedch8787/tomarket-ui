import React, { useState } from "react";
import { Card } from "@mui/material";
import MDTypography from "components/MDTypography";
import BubbleChart from "muiComponents/Charts/BubbleChart";
import { bubbleChartData } from "./data";
import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";

const salesRepNames = {
  Patrick: "Patrick",
  Garret: "Garrett",
  Jimmy: "Jimmy",
  Mardock: "John",
  Elise: "Elise",
  "Ann Marie": "Ann Marie",
  House: "House",
  Jeff: "Jeff",
};

const transformedBubbleChartData = {};
Object.keys(bubbleChartData).forEach((key) => {
  const newName = salesRepNames[key] || key;
  transformedBubbleChartData[newName] = bubbleChartData[key];
});

const allSalesRepOptions = Object.keys(transformedBubbleChartData)?.map((rep) => ({
  id: rep,
  name: rep,
}));

function BubbleChartCard() {
  const [selectedSalesRep, setSelectedSalesRep] = useState(
    allSalesRepOptions.slice(0, 3).map((rep) => rep?.id)
  );

  const handleSalesRepChange = (value) => {
    setSelectedSalesRep(value);
  };

  const filteredBubbleChartData = selectedSalesRep
    .map((rep) => ({
      label: rep,
      data: transformedBubbleChartData[rep] || [],
    }))
    .filter((dataset) => dataset.data.length > 0);

  return (
    <Card>
      <MDBox p={3}>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <MDTypography variant="h6" gutterBottom>
            Sales Rep Activity Overview
          </MDTypography>
          <MDBox display="flex" alignItems="center" gap={3}>
            <MDTypography variant="h6" gutterBottom sx={{ mt: 2 }}>
              SalesRep:
            </MDTypography>
            <MDBox width="250px">
              <Dropdown
                placeholder="Select Sales Rep"
                options={allSalesRepOptions}
                selected={selectedSalesRep}
                onChange={handleSalesRepChange}
                getOptionLabel={(option) => option?.name}
                multiSelect
                maxSelections={5}
                selectionUnit="Reps"
              />
            </MDBox>
          </MDBox>
        </MDBox>
        <BubbleChart datasets={filteredBubbleChartData} />
      </MDBox>
    </Card>
  );
}

export default BubbleChartCard;
