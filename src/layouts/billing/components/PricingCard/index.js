import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import StripeCheckoutButton from "stripe/StripeCheckoutButton";

function PricingCard({ title, price, details, disabled, type }) {
  return (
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
      <MDBox p={3}>
        <MDTypography variant="h5" fontWeight="bold" textTransform="uppercase" color="dark" mb={2}>
          {title}
        </MDTypography>

        <MDBox
          sx={{
            backgroundColor: "#f5f5f5",
            borderRadius: "8px",
            padding: "1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <MDTypography variant="body1" fontWeight="medium" color="text">
            Price
          </MDTypography>
          <MDTypography variant="h6" fontWeight="bold" color="dark">
            {price}
          </MDTypography>
        </MDBox>

        <MDBox mt={2} sx={{ height: "200px" }}>
          {details.map((detail, index) => (
            <MDBox key={index} display="flex" alignItems="center" mb={1}>
              <TaskAltIcon sx={{ fontSize: "1rem", mr: 1, color: "success.main" }} />
              <MDTypography variant="body2" color="text">
                {detail}
              </MDTypography>
            </MDBox>
          ))}
        </MDBox>

        <MDBox mt={3}>
          <StripeCheckoutButton disabled={disabled} planType={type} />
        </MDBox>
      </MDBox>
    </Card>
  );
}

PricingCard.propTypes = {
  title: PropTypes.string.isRequired,
  price: PropTypes.string.isRequired,
  details: PropTypes.arrayOf(PropTypes.string).isRequired,
  disabled: PropTypes.bool.isRequired,
};

export default PricingCard;
