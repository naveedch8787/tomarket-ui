import { useState } from "react";
import { Chip } from "@mui/material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

import { useUser } from "context/userContext";
import {
  CONNECTIONS_REQUEST_BY_ADMIN,
  CONNECTIONS_REQUEST_BY_DISTRIBUTOR,
} from "api-client/endpoints";
import apiClient from "api-client";

const COLUMNS = {
  name: {
    Header: "Name",
    accessor: "name",
    align: "left",
    disableSortBy: false,
  },
  request: {
    Header: "Request to connect",
    accessor: "connect",
    align: "right",
    disableSortBy: true,
  },
};

const brandsData = (tableData) => {
  const tableColumns = ["name", "connect"];

  const Brand = ({ name }) => (
    <MDBox display="flex" alignItems="center" lineHeight={1}>
      <MDTypography variant="caption" fontWeight="medium">
        {name}
      </MDTypography>
    </MDBox>
  );

  const Connect = ({ id }) => {
    const [loading, setLoading] = useState(false);
    const [chipState, setChipState] = useState("");
    const { user } = useUser();

    const handleOnClick = async () => {
      try {
        setLoading(true);

        const endpoint = user?.isSuperAdmin
          ? CONNECTIONS_REQUEST_BY_ADMIN
          : CONNECTIONS_REQUEST_BY_DISTRIBUTOR;

        const requestData = user?.isSuperAdmin
          ? { brandId: id, distributorId: user?.user?.id, accountType: "distributor" }
          : { brandId: id };
        await apiClient.post(endpoint, requestData);
        setChipState(user?.isSuperAdmin ? "Confirmed" : "Pending");
      } catch (error) {
        console.error("Error making request:", error?.message);
      } finally {
        setLoading(false);
      }
    };

    return (
      <MDBox>
        {chipState ? (
          <Chip label={chipState} variant="outlined" />
        ) : (
          <MDButton onClick={handleOnClick} variant="contained" color="success" disabled={loading}>
            Request to connect
          </MDButton>
        )}
      </MDBox>
    );
  };

  const filteredColumns = Object.values(COLUMNS);

  const renderComponent = (column, row) => {
    const componentsMap = {
      name: () => <Brand name={row?.name} />,
      connect: () => <Connect id={row?.id} state={row?.state} />,
    };

    return componentsMap[column] ? componentsMap[column]() : null;
  };
  return {
    columns: filteredColumns,
    rows: tableData?.map((row) => {
      return tableColumns?.reduce((acc, column) => {
        acc[column] = renderComponent(column, row);
        return acc;
      }, {});
    }),
  };
};

export default brandsData;
