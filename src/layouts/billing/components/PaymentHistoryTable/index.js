import { Card } from "@mui/material";
import { useEffect, useState } from "react";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

import { useUser } from "context/userContext";
import { tablePaymentHistoryData } from "./data";
import apiClient from "api-client";
import { PAYMENT_DETAILS } from "api-client/endpoints";

const PaymentHistoryTable = () => {
  const { user } = useUser();
  const [paymentHistory, setPaymentHistory] = useState([]);
  const { columns, rows } = tablePaymentHistoryData(paymentHistory);
  const accountId = user?.user?.account?.id;

  useEffect(() => {
    const fetchPaymentHistory = async () => {
      try {
        const { data } = await apiClient.get(`${PAYMENT_DETAILS}/${accountId}?limit=10`);
        setPaymentHistory(data || []);
      } catch (error) {
        console.error(
          "Error fetching payment history:",
          error?.response?.data?.message || error?.message
        );
      }
    };
    fetchPaymentHistory();
  }, []);

  return (
    <Card>
      <MDBox p={3} display="flex" justifyContent="space-between" alignItems="center">
        <MDTypography variant="h6" gutterBottom>
          Payment History
        </MDTypography>
      </MDBox>
      <MDBox>
        <PaginatedDataTable
          name="payments"
          table={{ columns, rows }}
          showTotalEntries={true}
          isSorted={false}
          canSearch={false}
          noEndBorder
          entriesPerPage={false}
        />
      </MDBox>
    </Card>
  );
};

export default PaymentHistoryTable;
