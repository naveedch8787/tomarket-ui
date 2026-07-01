import React, { useEffect, useState } from "react";
import { Divider, Card, CardContent } from "@mui/material";
import { useUser } from "context/userContext";
import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";
import { PerBuyerCost } from "helper";
import { ACCOUNT_BUYERS_COUNT } from "api-client/endpoints";
import apiClient from "api-client";

const NextInvoiceCard = () => {
  const [loading, setLoading] = useState(false);
  const [totalBuyers, setTotalBuyers] = useState(0);
  const { getAccount, getSubscription } = useUser();
  const account = getAccount();
  const subscription = getSubscription();
  const basePrice = subscription.amount / 100;
  const buyersCap = account.buyersCap;
  const buyerCost = account.buyersCharge ? totalBuyers * PerBuyerCost : 0;
  const discount =
    account.buyersCharge && buyersCap && totalBuyers > buyersCap
      ? (totalBuyers - buyersCap) * PerBuyerCost
      : 0;
  const subtotal = basePrice + (buyerCost - discount);

  useEffect(() => {
    if (subscription.type === "free") return;
    const fetchBuyerCount = async () => {
      setLoading(true);
      try {
        const {
          data: { buyersCount },
        } = await apiClient.get(`${ACCOUNT_BUYERS_COUNT}/${account.id}`);
        setTotalBuyers(buyersCount);
      } catch (error) {
        console.error("Error in ACCOUNT_BUYERS_COUNT:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBuyerCount();
  }, [subscription.type]);

  return (
    <>
      {!loading && subscription.type !== "free" && (
        <Card
          sx={{
            boxShadow: "0px 6px 15px rgba(0, 0, 0, 0.1)",
            borderRadius: "12px",
            transition: "background-color 0.3s ease",
            "&:hover": {
              backgroundColor: "#f0f0f0",
            },
          }}
        >
          <MDBox display="flex" flexDirection="column" gap={1} p={2}>
            <MDBox display="flex" alignsitem="center" gap={1}>
              <MDTypography variant="h5">Next Month Invoice</MDTypography>
              <MDTypography variant="overline" fontWeight="medium" color="text">
                (Estimated)
              </MDTypography>
            </MDBox>
            <MDBox display="flex" gap={1}>
              {buyerCost && totalBuyers ? (
                <>
                  <MDTypography variant="caption" fontWeight="medium" color="text">
                    Total Customers:{" "}
                    <MDTypography variant="caption" fontWeight="medium">
                      {totalBuyers}
                    </MDTypography>
                  </MDTypography>
                  <MDTypography variant="caption" fontWeight="medium" color="text">
                    Per Customer Cost:{" "}
                    <MDTypography variant="caption" fontWeight="medium">
                      ${PerBuyerCost}
                    </MDTypography>
                  </MDTypography>
                </>
              ) : null}
              {buyerCost && buyersCap && totalBuyers > buyersCap ? (
                <MDTypography variant="caption" fontWeight="medium" color="text">
                  Customer Cap:{" "}
                  <MDTypography variant="caption" fontWeight="medium">
                    {buyersCap}
                  </MDTypography>
                </MDTypography>
              ) : null}
            </MDBox>

            <MDBox display="flex" justifyContent="space-between">
              <MDTypography variant="body2" fontWeight="medium" color="text">
                Platform Fee
              </MDTypography>
              <MDTypography variant="body2" fontWeight="medium">
                ${basePrice.toFixed(2)}
              </MDTypography>
            </MDBox>

            {buyerCost ? (
              <MDBox display="flex" justifyContent="space-between">
                <MDTypography variant="body2" fontWeight="medium" color="text">
                  Customers Cost
                </MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  ${buyerCost.toFixed(2)}
                </MDTypography>
              </MDBox>
            ) : null}

            {discount ? (
              <MDBox display="flex" justifyContent="space-between">
                <MDTypography variant="body2" fontWeight="medium" color="text">
                  Discount
                </MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  ${discount.toFixed(2)}
                </MDTypography>
              </MDBox>
            ) : null}

            <Divider sx={{ my: 1 }} />

            <MDBox display="flex" justifyContent="space-between">
              <MDTypography variant="body2" fontWeight="medium" color="text">
                Subtotal
              </MDTypography>
              <MDTypography variant="body2" fontWeight="medium">
                ${subtotal.toFixed(2)}
              </MDTypography>
            </MDBox>
          </MDBox>
        </Card>
      )}
    </>
  );
};

export default NextInvoiceCard;
