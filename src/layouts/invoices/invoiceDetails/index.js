import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { Card, CardContent, Grid } from "@mui/material";

import api from "../../../axios";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { salesLineItemsTable } from "../components/saleLineItemsTable";
import SaleLineItemsCard from "../components/saleLineItemsCard";
import { normalizeDate } from "helper";

const InvoiceDetails = () => {
  const { id } = useParams();
  const [invoiceData, setInvoiceData] = useState(null);
  const [lineItems, setLineItems] = useState({ columns: [], rows: [] });

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await api.get(`/quickbook-invoice/${id}`);
      setInvoiceData(response?.data);
      setLineItems(salesLineItemsTable(response?.data?.saleLineItems));
    } catch (error) {}
  };

  return (
    <>
      <Card>
        <MDBox p={3}>
          <MDTypography variant="h5" gutterBottom>
            Invoice Details
          </MDTypography>
        </MDBox>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs>
              <MDBox mb={2}>
                <MDTypography variant="h6" mt={3}>
                  Customer Name:
                </MDTypography>
                <MDTypography fontWeight="light" variant="body2">
                  {invoiceData?.customerName || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Total Amount:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {`$${invoiceData?.totalAmount}` || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Invoice Date:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {normalizeDate(invoiceData?.invoiceDate) || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Distributor Name:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {invoiceData?.distributor?.name || "Not Available"}
                </MDTypography>
              </MDBox>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <MDBox marginTop={3}>
        <SaleLineItemsCard LineItemsData={lineItems} />
      </MDBox>
    </>
  );
};

export default InvoiceDetails;
