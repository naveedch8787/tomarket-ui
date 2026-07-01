import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

import { Card, CardContent, Grid } from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { useUser } from "context/userContext";
import apiClient from "api-client";
import { useNavigate } from "react-router-dom";

import SalesRepCustomerPurchaseHistory from "layouts/distributor-sales-rep-dashboard/components/salesRepCustomerPurchaseHistory";
import SalesRepProductsSpikesAndFalloffs from "layouts/distributor-sales-rep-dashboard/components/productSpikesAndFallOffs";
import { useLoader } from "context/loaderContext";

const SalesRepProductDetails = () => {
  const { id } = useParams();
  const { setBreadcrumbEntity, clearBreadcrumbEntity } = useUser();
  const navigate = useNavigate();
  const { showLoader } = useLoader();

  const [product, setProduct] = useState({
    name: "",
    description: "",
    sku: "",
    totalSoldWeek: "",
    totalSoldMonth: "",
    latestBuyer: [],
    type: "",
  });

  useEffect(() => {
    fetchProduct();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, clearBreadcrumbEntity]);

  const fetchProduct = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`sales-rep/${id}/sales-rep-product-stats`);
      setProduct(data);
      if (data?.id && data?.displayName) {
        setBreadcrumbEntity(data?.id, data?.displayName);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  return (
    <>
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
                <MDBox
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  width="100%"
                >
                  <MDTypography variant="h4" gutterBottom>
                    Product Details
                  </MDTypography>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="body2" fontWeight="light">
                    {product?.description || "No Description Available"}
                  </MDTypography>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="h6" mt={3}>
                    Product Name:
                  </MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {product?.displayName || "Not Available"}
                    {!product.brandId && !product.parentProductBrandId && (
                      <Tooltip title="Unlinked product">
                        <LinkOffIcon
                          sx={{
                            ml: 1,
                            mb: 0.5,
                            fontSize: "25px !important",
                            color: "red",
                            verticalAlign: "middle",
                          }}
                        />
                      </Tooltip>
                    )}
                  </MDTypography>
                  <MDTypography variant="h6">SKU:</MDTypography>
                  <MDTypography fontWeight="light" variant="body2">
                    {product?.sku || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Total Sold (Week):</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {product?.totalSoldWeek}
                  </MDTypography>
                  <MDTypography variant="h6">Total Sold (Month):</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {product?.totalSoldMonth}
                  </MDTypography>
                  <MDTypography variant="h6">Brand:</MDTypography>
                  <MDTypography
                    variant="body2"
                    fontWeight="light"
                    // sx={{ cursor: "pointer" }}
                    // onClick={() => product?.brandId && navigate(`/brands/${product.brandId}`)}
                  >
                    {product?.brandName || "Unassociated Brand"}
                  </MDTypography>
                </MDBox>
              </MDBox>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <MDBox marginTop={3}>
        <SalesRepCustomerPurchaseHistory productId={id} />
      </MDBox>

      <MDBox marginTop={3}>
        <SalesRepProductsSpikesAndFalloffs productId={id} />
      </MDBox>
    </>
  );
};

export default SalesRepProductDetails;
