import { useState } from "react";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import { Chip } from "@mui/material";
import { Name } from "helper";
import apiClient from "api-client";
import { CONNECTIONS } from "api-client/endpoints";

const getColumns = (disableSortByCondition) => ({
  name: {
    Header: "Name",
    accessor: "name",
    align: "left",
    disableSortBy: disableSortByCondition,
  },
  state: {
    Header: "State",
    accessor: "state",
    align: "left",
  },
  noOfCustomers: {
    Header: "# of Customers",
    accessor: "noOfCustomers",
    align: "left",
  },
  totalOrders: {
    Header: "Total Orders",
    accessor: "totalOrders",
    align: "left",
  },
  noOfProducts: {
    Header: "# of Products",
    accessor: "noOfProducts",
    align: "left",
  },
  request: {
    Header: "Connection Requests",
    accessor: "request",
    align: "right",
    disableSortBy: true,
  },
});

const connectionRequestsData = (tableData, columns, disableSortByCondition = false) => {
  const columnNames = getColumns(disableSortByCondition);

  const Connect = ({ id, state }) => {
    const [loading, setLoading] = useState(false);
    const [chipState, setChipState] = useState(state);
    const handleOnClick = async (value) => {
      try {
        setLoading(true);
        await apiClient.patch(CONNECTIONS + `/${id}`, { state: value });
        setChipState(value);
      } catch (error) {
        console.log(error?.response?.data?.message || error?.message);
      } finally {
        setLoading(false);
      }
    };

    return (
      <MDBox display="flex" gap={2}>
        {chipState === "request_by_brand" || chipState === "request_by_distributor" ? (
          <>
            <MDButton
              onClick={() => handleOnClick("rejected")}
              variant="contained"
              color="error"
              disabled={loading}
            >
              Cancel
            </MDButton>
            <MDButton
              onClick={() => handleOnClick("confirmed")}
              variant="contained"
              color="success"
              disabled={loading}
            >
              Accept
            </MDButton>
          </>
        ) : (
          <Chip
            label={chipState}
            sx={{ textTransform: "capitalize" }}
            variant="outlined"
            color={chipState === "rejected" ? "error" : "success"}
          />
        )}
      </MDBox>
    );
  };

  const renderComponent = (column, row) => {
    const componentsMap = {
      name: () => <Name name={row?.name} />,
      state: () => <Name name={row?.accountState} />,
      noOfCustomers: () => <Name name={row?.totalBuyers} />,
      totalOrders: () => <Name name={row?.totalOrders} />,
      noOfProducts: () => <Name name={row?.totalProducts} />,
      request: () => <Connect id={row?.id} state={row?.state} />,
    };

    return componentsMap[column] ? componentsMap[column]() : null;
  };

  return {
    columns: columns.map((col) => columnNames[col]),
    rows: tableData?.map((row) => {
      return columns.reduce((acc, column) => {
        acc[column] = renderComponent(column, row);
        return acc;
      }, {});
    }),
  };
};

export default connectionRequestsData;
