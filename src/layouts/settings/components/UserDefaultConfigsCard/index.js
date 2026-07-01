import React, { useState, useEffect } from "react";
import apiClient from "api-client";

import { Card, CardContent, Grid, RadioGroup, FormControlLabel, Radio } from "@mui/material";
import MDTypography from "components/MDTypography";
import { toast } from "react-toastify";

import { entriesPerPageOptions } from "helper";
import { useUser } from "context/userContext";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";
import CustomDateFilter from "components/CustomDateFilter";

const UserDefaultConfigsCard = () => {
  const { getUserId, updateUser, user } = useUser();
  const { showLoader } = useLoader();
  const { defaultEntries, defaultDateRange } = useDefaultUserConfigs();

  const [entries, setEntries] = useState(defaultEntries.toString());
  const [dateRange, setDateRange] = useState(defaultDateRange);

  useEffect(() => {
    if (JSON.stringify(dateRange) !== JSON.stringify(defaultDateRange)) {
      setDateRange(defaultDateRange);
    }
  }, [defaultDateRange]);

  useEffect(() => {
    if (entries !== defaultEntries.toString()) {
      setEntries(defaultEntries.toString());
    }
  }, [defaultEntries]);

  const updateUserDefaults = async (newDefaults) => {
    try {
      showLoader(true);

      const payload = {
        entriesPerPage: newDefaults?.entriesPerPage ?? defaultEntries,

        ...(newDefaults?.dateFilter?.timeFilter === "custom"
          ? {
              timeFilter: newDefaults.dateFilter.timeFilter,
              startDate: newDefaults.dateFilter.startDate,
              endDate: newDefaults.dateFilter.endDate,
            }
          : {
              timeFilter: newDefaults?.dateFilter?.timeFilter,
            }),
      };

      const { data } = await apiClient.patch(`users/${getUserId()}`, { defaultSettings: payload });

      updateUser({ ...user?.user, ...data });
      toast.success("Defaults updated successfully");
    } catch (error) {
      console.error("Error updating user defaults:", error);
    } finally {
      showLoader(false);
    }
  };

  const handleEntriesChange = (event) => {
    const parsedValue = parseInt(event.target.value, 10);
    if (!parsedValue) return toast.error("Invalid number for entries per page");

    setEntries(parsedValue.toString());
    updateUserDefaults({ entriesPerPage: parsedValue });
  };

  const handleDateRangeChange = (newRange) => {
    setDateRange(newRange);
    updateUserDefaults({ dateFilter: newRange });
  };

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent sx={{ mt: 2 }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item xs={6}>
            <MDTypography variant="h5">Defaults</MDTypography>
          </Grid>

          <Grid item xs={12} sx={{ ml: 4 }}>
            <MDTypography variant="subtitle2" color="dark">
              Date Filter
            </MDTypography>
          </Grid>

          <CustomDateFilter
            value={dateRange}
            onChange={handleDateRangeChange}
            sx={{ mt: 2, ml: 3 }}
          />

          <Grid item xs={12} sx={{ ml: 4, mt: 2 }}>
            <MDTypography variant="subtitle2" color="dark">
              Entries per page
            </MDTypography>
          </Grid>

          <Grid item xs={12} sx={{ ml: 4 }}>
            <RadioGroup row value={entries} onChange={handleEntriesChange}>
              {entriesPerPageOptions?.map((option) => (
                <FormControlLabel key={option} value={option} control={<Radio />} label={option} />
              ))}
            </RadioGroup>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default UserDefaultConfigsCard;
