import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import { Card, CardContent, Grid } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import Tooltip from "@mui/material/Tooltip";
import LinkOffIcon from "@mui/icons-material/LinkOff";

import { useUser } from "context/userContext";
import apiClient from "api-client";
import { useLoader } from "context/loaderContext";
import Dropdown from "components/Dropdown";
import MDButton from "components/MDButton";
import { toast } from "react-toastify";

const ProductProfile = () => {
  const { id } = useParams();
  const { showLoader } = useLoader();

  const { setBreadcrumbEntity, clearBreadcrumbEntity, getDistributorId } = useUser();
  const [selectedBrand, setSelectedBrand] = useState({ id: null, name: "Unassociated Brand" });
  const [isChangedBrand, setIsChangedBrand] = useState(false);
  const distributorId = getDistributorId();
  const [brandList, setBrandList] = useState([]);
  const navigate = useNavigate();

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
    fetchAllBuyers();
    return () => {
      clearBreadcrumbEntity();
    };
  }, [id, clearBreadcrumbEntity]);

  const fetchProduct = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`products/${id}/profile`, { distributorId });
      setProduct(data);
      setSelectedBrand({
        id: data?.brandId || null,
        name: data?.brandName || "Unassociated Brand",
      });
      if (data?.id && data?.displayName) {
        setBreadcrumbEntity(data?.id, data?.displayName);
      }
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const fetchAllBuyers = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`connections/distributor-brands-list`);
      setBrandList(data.map((item) => item.brand));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const onChangeBrand = (value) => {
    setIsChangedBrand(true);
    setSelectedBrand(value);
  };

  const onSaveBrand = async () => {
    try {
      const response = await apiClient.post(`products/${id}/update-brand`, {
        brandId: selectedBrand.id,
      });
      toast.success(response?.data?.message || "Brand associated successfully");
      setIsChangedBrand(false);
    } catch (error) {
      toast.error("Error in associating brand");
      console.error(error?.response?.data?.message || error?.message);
    }
  };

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
                  Product Details
                </MDTypography>
                {isChangedBrand && (
                  <MDBox>
                    <MDButton variant="gradient" color="success" onClick={onSaveBrand}>
                      Save Changes
                    </MDButton>
                  </MDBox>
                )}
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
                <MDTypography variant="h6">Type:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {product?.type || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Category:</MDTypography>
                <MDTypography variant="body2" fontWeight="light">
                  {product?.category || "Not Available"}
                </MDTypography>
                <MDTypography variant="h6">Brand:</MDTypography>
                {/* <MDTypography
                  variant="body2"
                  fontWeight="light"
                  sx={{ cursor: "pointer" }}
                  onClick={() => product?.brandId && navigate(`/brands/${product.brandId}`)}
                >
                  {product?.brandName || "Unassociated Brand"}
                </MDTypography> */}
                <Dropdown
                  options={brandList}
                  selected={selectedBrand.id}
                  onChange={onChangeBrand}
                  getOptionLabel={(option) => option?.id || ""}
                  isOptionEqualToValue={(option, value) => option?.id === value?.id}
                  fullWidth
                  placeholder={"Unassociated Brand"}
                />
                <MDTypography variant="h6">Latest Customers:</MDTypography>
                {product.latestBuyers?.length > 0 ? (
                  <ul style={{ paddingLeft: "1rem", marginTop: "0.5rem" }}>
                    {product.latestBuyers.map((buyer, index) => (
                      <li key={buyer?.id || index}>
                        <MDTypography
                          variant="body2"
                          fontWeight="light"
                          onClick={() => navigate(`/customers/${buyer?.id}`)}
                          sx={{ cursor: "pointer" }}
                        >
                          {buyer?.displayName || "N/A"}
                        </MDTypography>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <MDTypography variant="body2" fontWeight="light">
                    Not Available
                  </MDTypography>
                )}
              </MDBox>
            </MDBox>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ProductProfile;
