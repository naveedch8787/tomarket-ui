import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { productSalesDetailsData } from "../saleDetails";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { SALES_PRODUCT_SALES } from "api-client/endpoints";
import { handleSorting, Pagination } from "helper";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const ProductSaleDetails = () => {
  const { productId } = useParams();
  const { showLoader } = useLoader();
  const { setBreadcrumbEntity, clearBreadcrumbEntity } = useUser();

  const [productSales, setProductSales] = useState({ columns: [], rows: [] });
  const [productName, setProductName] = useState("");
  const [meta, setMeta] = useState();
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const { defaultEntries } = useDefaultUserConfigs();
  const [entriesPerPage, setEntriesPerPage] = useState(defaultEntries);

  useEffect(() => {
    fetchSalesData(meta?.currentPage);
    return () => {
      clearBreadcrumbEntity();
    };
  }, [sortBy, sortOrder, clearBreadcrumbEntity, entriesPerPage]);

  const fetchSalesData = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      showLoader(true);
      const {
        data: { data, meta: metaData },
      } = await apiClient.get(SALES_PRODUCT_SALES + `/${productId}`, {
        page,
        limit,
        sortBy,
        sortOrder,
      });

      setProductSales(productSalesDetailsData(data));
      setProductName(data[0]?.productName);

      if (data[0]?.productName && productId) {
        setBreadcrumbEntity(productId, data[0]?.productName);
      }
      setMeta(metaData);
    } catch (error) {
      console.error(error);
    } finally {
      showLoader(false);
    }
  };

  const handleSortChange = (columnId, sortDirection) =>
    handleSorting(columnId, sortDirection, sortBy, sortOrder, setSortBy, setSortOrder);

  return (
    <Card>
      <CardContent>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <MDTypography variant="h5" gutterBottom>
            {productName} Order Details
          </MDTypography>
        </MDBox>
        <MDBox>
          <PaginatedDataTable
            name="historical product orders"
            table={productSales}
            showTotalEntries={true}
            isSorted={true}
            onSortChange={handleSortChange}
            noEndBorder
            entriesPerPage={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            showCheckbox={false}
            fetchData={fetchSalesData}
            meta={meta}
          />
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default ProductSaleDetails;
