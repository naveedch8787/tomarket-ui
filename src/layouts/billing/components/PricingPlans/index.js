import React from "react";
import { Grid } from "@mui/material";
import PricingCard from "../PricingCard";
import { useUser } from "context/userContext";
import NextInvoiceCard from "../NextInvoiceCard";

const PricingPlans = ({ onSubscribe }) => {
  const { getAccount } = useUser();
  const account = getAccount();
  const plans = [
    {
      title: "Monthly",
      type: "basic",
      price: "$50",
      details: [
        "Access to all basic features",
        "24/7 customer support",
        ...(account?.buyersCharge ? ["$1/customer monthly charge"] : []),
      ],
      disabled: false,
    },

    // {
    //   title: "Enterprise",
    //   price: "N/A",
    //   type: "enterprise",
    //   details: [
    //     "Access to all features, including premium",
    //     "24/7 VIP customer support",
    //     "Unlimited storage",
    //     "Unlimited users",
    //   ],
    //   disabled: true,
    // },
  ];

  return (
    <Grid container spacing={3}>
      {plans?.map((plan, index) => (
        <Grid item xs={12} sm={6} lg={4} mt={2} key={index}>
          <PricingCard {...plan} onSubscribe={() => onSubscribe(index)} />
        </Grid>
      ))}
      <Grid item xs={12} sm={6} lg={4} mt={2}>
        <NextInvoiceCard />
      </Grid>
    </Grid>
  );
};

export default PricingPlans;
