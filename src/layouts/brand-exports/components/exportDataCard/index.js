import { useState, useEffect } from "react";
import { Card } from "@mui/material";

import MDBox from "components/MDBox";
import Dropdown from "components/Dropdown";
import MDTypography from "components/MDTypography";
import CustomDateFilter from "components/CustomDateFilter";
import MDButton from "components/MDButton";

import { useUser } from "context/userContext";
import { useLoader } from "context/loaderContext";
import apiClient from "api-client";
import { CONNECTIONS_BRAND_DISTRIBUTOR } from "api-client/endpoints";
import { toast } from "react-toastify";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const ExportDataCard = () => {
  const [distributors, setDistributors] = useState([]);
  const [selectedDistributor, setSelectedDistributor] = useState([]);
  const { defaultDateRange } = useDefaultUserConfigs();

  const { getBrandId } = useUser();
  const { showLoader } = useLoader();

  const brandId = getBrandId();
  const [dateRange, setDateRange] = useState(defaultDateRange);

  useEffect(() => {
    fetchDistributors();
  }, []);

  const fetchDistributors = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(CONNECTIONS_BRAND_DISTRIBUTOR);
      const mappedDistributors = data?.map((connection) => ({
        id: connection?.distributor?.id,
        name: connection?.distributor?.name,
      }));

      setDistributors(mappedDistributors);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleExport = async () => {
    try {
      if (!selectedDistributor.length) {
        toast.error("At least one distributor must be selected to export data");
        return;
      }
      const params = new URLSearchParams();
      selectedDistributor.forEach((id) => {
        params.append("filterBy[distributorIds][]", String(id));
      });
      if (dateRange?.startDate) params.set("startDate", dateRange.startDate);
      if (dateRange?.endDate) params.set("endDate", dateRange.endDate);
      params.set("token", localStorage.getItem("accessToken"));
      window.location.href = `${
        process.env.REACT_APP_BASE_URL
      }brands/export/${brandId}/distributor-data-csv?${params.toString()}`;
    } catch (error) {
      toast.error("Error while downloading CSV file");
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleDistributorChange = (selectedOptions) => {
    setSelectedDistributor(selectedOptions || []);
  };

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDTypography variant="h4">Exports</MDTypography>

        <MDBox display="flex" alignItems="center" gap={2}>
          <Dropdown
            placeholder="Select Distributor"
            options={distributors}
            selected={selectedDistributor}
            onChange={handleDistributorChange}
            getOptionLabel={(option) => option?.name}
            multiSelect
            maxSelections={5}
            selectionUnit="Distributor"
          />
          <CustomDateFilter onChange={setDateRange} value={dateRange} />
        </MDBox>
      </MDBox>

      <MDBox display="flex" justifyContent="flex-start" p={3} pt={2}>
        <MDButton
          variant="contained"
          color="success"
          onClick={handleExport}
          disabled={selectedDistributor.length === 0}
        >
          Export Data
        </MDButton>
      </MDBox>
    </Card>
  );
};
export default ExportDataCard;
