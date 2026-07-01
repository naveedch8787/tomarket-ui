import { useParams } from "react-router-dom";

import { Grid, Card, CardContent } from "@mui/material";

import MDBox from "components/MDBox";
import MDAvatar from "components/MDAvatar";
import MDTypography from "components/MDTypography";

const salesRepBrandsData = [
  {
    accountid: 1,
    brandname: "Organic Harvest",
    email: "john@organicharvest.com",
    description: "Organic food products supplier",
    connectionCount: 3,
    productCount: 45,
    userName: "John Smith",
  },
  {
    accountid: 2,
    brandname: "Green Valley",
    connectionCount: 2,
    productCount: 28,
    userName: "Sarah Johnson",
    email: "sarah@greenvalley.com",
  },
  {
    accountid: 3,
    brandname: "Pure Naturals",
    connectionCount: 1,
    productCount: 15,
    userName: "Michael Brown",
    email: "michael@purenaturals.com",
  },
];

const BrandProfile = () => {
  const { id } = useParams();

  const brandData = salesRepBrandsData.find((brand) => brand.accountid === Number(id)) || {};

  const {
    brandname: brandName = "",
    email = "",
    description = "",
    connectionCount = 0,
    productCount = 0,
    userName = "",
  } = brandData;

  return (
    <Card>
      <CardContent>
        <Grid container spacing={2}>
          <Grid item xs>
            <MDBox
              display="flex"
              flexDirection="column"
              justifyContent="center"
              alignItems="flex-start"
              mt={2}
            >
              <MDBox display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <MDTypography variant="h4" gutterBottom>
                  {brandName || "Not Available"}
                </MDTypography>
                <MDAvatar bgColor="success" size="xl" shadow="md" alt="Brand Logo" />
              </MDBox>
              <MDBox mb={2}>
                <MDTypography variant="body2" fontWeight="light">
                  {description || "No Description Available"}
                </MDTypography>
              </MDBox>
              <MDBox mb={2}>
                <MDTypography variant="h6">Contact Name:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {userName || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Contact Email:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {email || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Connected Distributors:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {connectionCount}
                </MDTypography>
                <MDTypography variant="h6">Total Products:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {productCount}
                </MDTypography>
              </MDBox>
            </MDBox>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default BrandProfile;
