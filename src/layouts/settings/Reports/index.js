import { useEffect, useState, useMemo } from "react";
import { Checkbox, FormControl, FormControlLabel, Switch } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import apiClient from "api-client";

const reportFrequency = {
  Daily: "daily",
  Weekly: "weekly",
  Monthly: "monthly",
};
const options = ["daily", "weekly", "monthly"];

const Reports = ({ accountId }) => {
  const [reportData, setReportData] = useState({
    id: "",
    sendReport: false,
    reportFrequency: reportFrequency.Monthly,
  });

  useEffect(() => {
    const getReport = async () => {
      try {
        const { data } = await apiClient.get(`reports/brand/${accountId}`);
        setReportData(data);
      } catch (error) {
        console.error(error?.response?.data?.message || error?.message);
      }
    };
    getReport();
  }, [accountId]);

  const handleCheckboxChange = async (option) => {
    try {
      const { data } = await apiClient.patch(`reports/${reportData.id}`, {
        reportFrequency: option,
      });
      setReportData(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleToggle = async () => {
    try {
      const { data } = await apiClient.patch(`reports/${reportData.id}`, {
        sendReport: !reportData.sendReport,
      });
      setReportData(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const frequencyCheckboxes = useMemo(
    () =>
      options.map((option) => (
        <FormControlLabel
          key={option}
          control={
            <Checkbox
              checked={reportData.reportFrequency === option}
              onChange={() => handleCheckboxChange(option)}
              disabled={!reportData.sendReport}
            />
          }
          label={option.charAt(0).toUpperCase() + option.slice(1)}
          sx={{
            opacity: !reportData.sendReport ? 0.5 : 1,
          }}
        />
      )),
    [reportData.sendReport, reportData.reportFrequency]
  );

  return (
    <MDBox>
      <MDBox display="flex" alignItems="center" justifyContent="space-between">
        <MDTypography variant="h5">Send Coffee Reports</MDTypography>
        <FormControlLabel
          control={<Switch checked={reportData.sendReport ?? false} onChange={handleToggle} />}
          label={reportData.sendReport ? "On" : "Off"}
        />
      </MDBox>
      <MDBox>
        <FormControl component="fieldset">{frequencyCheckboxes}</FormControl>
      </MDBox>
    </MDBox>
  );
};

export default Reports;
