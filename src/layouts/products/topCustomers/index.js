import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "@mui/material";
import PaginatedDataTableWithAccordion from "muiComponents/Tables/PaginatedDataTableWithAccordion";

import { topCustomersTableData } from "./TopCustomersTable";
import { useUser } from "context/userContext";
import apiClient from "api-client";
import { useLoader } from "context/loaderContext";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const ProductTopCustomers = () => {
  const { id } = useParams();
  const [topCustomers, setTopCustomers] = useState({ columns: [], rows: [] });
  const { defaultDateRange } = useDefaultUserConfigs();

  const { getBrandId } = useUser();
  const navigate = useNavigate();
  const brandId = getBrandId();
  const [dateRange, setDateRange] = useState(defaultDateRange);

  const { showLoader } = useLoader();

  useEffect(() => {
    fetchTopCustomers();
  }, [id, dateRange]);

  const fetchTopCustomers = async () => {
    try {
      showLoader(true);
      const { data } = await apiClient.get(`products/${id}/top-customers/brand/${brandId}`, {
        ...dateRange,
      });

      setTopCustomers(topCustomersTableData(data));
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      showLoader(false);
    }
  };

  const handleRowClick = (row) => {
    row?.id ? navigate(`/customers/${row?.id}`) : navigate(`/customers`);
  };

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <PaginatedDataTableWithAccordion
          name="Top Customers"
          table={topCustomers}
          isSorted={true}
          noEndBorder
          fetchData={fetchTopCustomers}
          onRowClick={handleRowClick}
          canDateFilter
          onChangeDateFilter={setDateRange}
          dateRangeValue={dateRange}
        />
      </CardContent>
    </Card>
  );
};

export default ProductTopCustomers;
