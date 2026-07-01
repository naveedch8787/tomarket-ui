import { Grid } from "@mui/material";
import ExportDataCard from "./components/exportDataCard";
import ExportHistoryTable from "./components/exportHistoryTable";

const Exports = () => {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <ExportDataCard />
      </Grid>
      <Grid item xs={12}>
        <ExportHistoryTable />
      </Grid>
    </Grid>
  );
};

export default Exports;
