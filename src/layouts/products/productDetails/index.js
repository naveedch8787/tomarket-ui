import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { Card, CardContent, Grid } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDTooltip from "components/MDTooltip";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { PRODUCTS } from "api-client/endpoints";
import EditProductModal from "../components/Modals/editProductModal";
import AvailableProducts from "../availableProducts";
import MergedProducts from "../mergedProducts";
import CustomerPurchaseHistory from "../customerPurchaseHistory";
import { useLoader } from "context/loaderContext";
import ProductTopCustomers from "../topCustomers";

const ProductDetails = () => {
  const { id } = useParams();
  const {
    user: { isImpersonating, isSuperAdmin },
    getBrandId,
    setBreadcrumbEntity,
    clearBreadcrumbEntity,
    getDistributorId,
  } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const { showLoader } = useLoader();
  const { brandId, distributorId } = location.state || {};

  const [refetchAvailableProducts, setRefetchAvailableProducts] = useState(() => () => {});
  const [refetchMergedProducts, setRefetchMergedProducts] = useState(() => () => {});

  const [product, setProduct] = useState({
    name: "",
    description: "",
    sku: "",
    totalSoldWeek: "",
    totalSoldMonth: "",
    latestBuyer: [],
    type: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProduct();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, clearBreadcrumbEntity]);

  const fetchProduct = async () => {
    try {
      showLoader(true);
      const resolvedBrandId = brandId || getBrandId();
      const resolvedDistributorId = distributorId || getDistributorId();
      const { data } = await apiClient.get(PRODUCTS + `/${id}/product-details`, {
        ...(resolvedBrandId && { brandId: resolvedBrandId }),
        ...(resolvedDistributorId && { distributorId: resolvedDistributorId }),
      });
      setProduct(data);
      if (data?.id && data?.displayName) {
        setBreadcrumbEntity(data.id, data.displayName);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleUpdateProduct = () => setIsEditing(true);

  const handleSaveProduct = async (values) => {
    try {
      await apiClient.patch(PRODUCTS + `/${product.id}`, { displayName: values?.name });
      toast.success("Product Name updated successfully!");
      fetchProduct();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setIsEditing(false);
    }
  };

  const handleCancel = () => setIsEditing(false);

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
                  <MDBox display="flex">
                    <MDBox mb={2}>
                      <MDTooltip
                        title={product?.type === "parent" ? "Edit Parent" : "Edit Product Name"}
                        arrow={false}
                      >
                        <IconButton
                          variant="gradient"
                          color="success"
                          onClick={handleUpdateProduct}
                        >
                          <Icon>editIcon</Icon>
                        </IconButton>
                      </MDTooltip>
                    </MDBox>
                  </MDBox>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="body2" fontWeight="light">
                    {product.description || "No Description Available"}
                  </MDTypography>
                </MDBox>
                <MDBox mb={2}>
                  <MDTypography variant="h6" mt={3}>
                    Product Name:
                  </MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {product.displayName || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">SKU:</MDTypography>
                  <MDTypography fontWeight="light" variant="body2">
                    {product.sku || "Not Available"}
                  </MDTypography>
                  <MDTypography variant="h6">Total Sold (Week):</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {product.totalSoldWeek}
                  </MDTypography>
                  <MDTypography variant="h6">Total Sold (Month):</MDTypography>
                  <MDTypography variant="body2" fontWeight="light">
                    {product.totalSoldMonth}
                  </MDTypography>
                  <MDTypography variant="h6">Latest Customers:</MDTypography>
                  {product?.latestBuyer?.length > 0 ? (
                    <ul style={{ paddingLeft: "1rem", marginTop: "0.5rem" }}>
                      {product.latestBuyer.map((buyer) => (
                        <li key={buyer.id}>
                          <MDTypography
                            variant="body2"
                            fontWeight="light"
                            sx={{ cursor: "pointer" }}
                            onClick={() => navigate(`/customers/${buyer.id}`)}
                          >
                            {buyer.displayName}
                          </MDTypography>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <MDTypography variant="body2" fontWeight="light">
                      Not Available
                    </MDTypography>
                  )}
                  <MDTypography variant="h6">Brand:</MDTypography>
                  <MDTypography
                    variant="body2"
                    fontWeight="light"
                    sx={{ cursor: "pointer" }}
                    onClick={() => product?.brandId && navigate(`/brands/${product.brandId}`)}
                  >
                    {product?.brandName || "Unassociated Brand"}
                  </MDTypography>
                </MDBox>
              </MDBox>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <EditProductModal
        product={product}
        onProductSave={handleSaveProduct}
        onCancel={handleCancel}
        onOpen={isEditing}
        onClose={handleCancel}
      />

      {product.type !== "parent" && (
        <MDBox marginTop={3}>
          <CustomerPurchaseHistory productId={id} />
        </MDBox>
      )}

      {(!isSuperAdmin || (isSuperAdmin && isImpersonating)) && <ProductTopCustomers />}

      {(!isSuperAdmin || (isSuperAdmin && isImpersonating && product.type === "parent")) && (
        <>
          <MDBox marginTop={3}>
            <AvailableProducts
              productId={id}
              refetchMergedProducts={refetchMergedProducts}
              registerRefetch={(callback) => setRefetchAvailableProducts(() => callback)}
            />
          </MDBox>
          <MDBox marginTop={3}>
            <MergedProducts
              productId={id}
              refetchAvailableProducts={refetchAvailableProducts}
              registerRefetch={(callback) => setRefetchMergedProducts(() => callback)}
            />
          </MDBox>
        </>
      )}
    </>
  );
};

export default ProductDetails;
