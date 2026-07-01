import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { Price } from "helper";
import { useProductSelection } from "context/useProductSelection";

export default function FallOffOrSpikeCard({ isFallOff, data }) {
  const { setSelectedProductId } = useProductSelection();
  const navigate = useNavigate();
  return (
    <Card
      sx={{ height: "100%", cursor: "pointer" }}
      onClick={(e) => {
        e.preventDefault();

        navigate(`/spikes-and-fall-offs${!isFallOff ? "#Spikes" : "#FallOffs"}`);
      }}
    >
      <CardContent style={{ flex: 1, display: "flex", flexDirection: "column", gap: "5px" }}>
        <MDTypography variant="h7" component="h5" gutterBottom>
          Top 5 {isFallOff ? "Fall Off" : "Spike"}
        </MDTypography>

        {data?.map((row, index) => (
          <MDBox
            key={index}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            width="100%"
          >
            <MDTypography
              sx={{ cursor: "pointer", width: "40%" }}
              variant="caption"
              fontWeight="regular"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedProductId(row.productId);
                navigate(`/customers/${row.customerId}`);
              }}
            >
              {row.customerName}
            </MDTypography>

            <MDTypography
              sx={{ cursor: "pointer", width: "40%" }}
              variant="caption"
              fontWeight="regular"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(`/products/${row.productId}`);
              }}
            >
              {row.productName}
            </MDTypography>

            <MDTypography
              style={{ width: "20%", textAlign: "right" }}
              variant="caption"
              fontWeight="bold"
            >
              <Price price={row.totalAmount} />
            </MDTypography>
          </MDBox>
        ))}
      </CardContent>
    </Card>
  );
}
