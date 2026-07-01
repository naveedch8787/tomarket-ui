import { useState } from "react";
import { Chip } from "@mui/material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";

import { useUser } from "context/userContext";
import { Name } from "helper";
import apiClient from "api-client";
import { CONNECTIONS_REQUEST_BY_ADMIN, CONNECTIONS_REQUEST_BY_BRAND } from "api-client/endpoints";

const COLUMNS = {
  name: {
    Header: "Name",
    accessor: "name",
    align: "left",
  },
  state: {
    Header: "State",
    accessor: "state",
    align: "left",
  },
  request: {
    Header: "Request to Connect",
    accessor: "request",
    align: "right",
  },
};

const distributorsTableData = (tableData, tableColumns = ["name", "state", "request"]) => {
  const Connect = ({ id }) => {
    const [loading, setLoading] = useState(false);
    const [state, setState] = useState(false);
    const [chipState, setChipState] = useState("");
    const { user } = useUser();

    const handleOnClick = async () => {
      try {
        setLoading(true);

        const endpoint = user?.isSuperAdmin
          ? CONNECTIONS_REQUEST_BY_ADMIN
          : CONNECTIONS_REQUEST_BY_BRAND;

        const requestData = user?.isSuperAdmin
          ? { brandId: user?.user?.id, distributorId: id, accountType: "brand" }
          : { distributorId: id };

        const response = await apiClient.post(endpoint, requestData);

        setChipState(response?.data?.state.includes("confirmed") ? "Confirmed" : "Pending");
      } catch (error) {
        console.error("Error making request:", error.message);
      } finally {
        setState(true);
        setLoading(false);
      }
    };

    return (
      <MDBox>
        {state ? (
          <Chip label={chipState} variant="outlined" />
        ) : (
          <MDButton onClick={handleOnClick} variant="contained" color="success" disabled={loading}>
            Request to connect
          </MDButton>
        )}
      </MDBox>
    );
  };

  const renderComponent = (column, row) => {
    const componentsMap = {
      name: () => <Name name={row?.name} />,
      state: () => <Name name={row?.account?.state?.abbreviation} />,
      request: () => <Connect id={row?.id} />,
    };

    return componentsMap[column] ? componentsMap[column]() : null;
  };

  return {
    columns: tableColumns.map((col) => COLUMNS[col]),
    rows: tableData?.map((row) => {
      return tableColumns?.reduce((acc, column) => {
        acc[column] = renderComponent(column, row);
        return acc;
      }, {});
    }),
  };
};

export default distributorsTableData;
