import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PieCard from "./pieCard";

const PieChart = ({ title, data, dataKey }) => {
  return (
    <Card>
      <MDBox p={2} sx={{ overflow: "visible" }}>
        <MDTypography variant="h6" gutterBottom>
          {title}
        </MDTypography>
        <PieCard data={data} dataKey={dataKey} />
      </MDBox>
    </Card>
  );
};

export default PieChart;
