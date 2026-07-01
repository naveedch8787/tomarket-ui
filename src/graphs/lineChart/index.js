import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import LineCard from "./lineCard";

const LineChart = ({ title, data, dataKey, chartType }) => {
  return (
    <MDBox p={2}>
      <MDTypography variant="h6" gutterBottom>
        {title}
      </MDTypography>
      <LineCard data={data} dataKey={dataKey} chartType={chartType} title={title} />
    </MDBox>
  );
};

export default LineChart;
