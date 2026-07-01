import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { masterCard, patternTree, visaCard } from "assets/assets";

const MasterCard = ({ card }) => {
  const formattedNumber = `**** **** **** ${card.last4 || ""}`;

  const formattedExpiry = `${card.exp_month || ""}/${
    card?.exp_year?.toString()?.slice(2, 4) || ""
  }`;

  const cardType = card?.brand?.toLowerCase() === "visa" ? "Visa" : "MasterCard";

  return (
    <Card
      sx={({ palette: { gradients }, functions: { linearGradient }, boxShadows: { xl } }) => ({
        background: linearGradient(gradients.dark.main, gradients.dark.state),
        boxShadow: xl,
        position: "relative",
      })}
    >
      <MDBox
        position="absolute"
        top={0}
        left={0}
        width="100%"
        height="100%"
        opacity={0.2}
        sx={{
          backgroundImage: `url(${patternTree})`,
          backgroundSize: "cover",
        }}
      />
      <MDBox position="relative" zIndex={2} p={2}>
        <MDBox color="white" p={1} lineHeight={0} display="flex" justifyContent="space-between">
          <Icon fontSize="default">wifi</Icon>
        </MDBox>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" gap={2}>
          <MDTypography variant="h5" color="white" fontWeight="medium" sx={{ mt: 3, mb: 5, pb: 1 }}>
            {formattedNumber || ""}
          </MDTypography>
        </MDBox>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" gap={1}>
          <MDBox mr={3} lineHeight={1} width="70%">
            <MDTypography variant="button" color="white" fontWeight="regular" opacity={0.8}>
              Card Holder
            </MDTypography>
            <MDTypography variant="h6" color="white" fontWeight="medium" textTransform="capitalize">
              {card?.name || ""}
            </MDTypography>
          </MDBox>
          <MDBox display="flex" justifyContent="flex-end" width="20%" gap={2}>
            <MDBox lineHeight={1}>
              <MDTypography variant="button" color="white" fontWeight="regular" opacity={0.8}>
                Expires
              </MDTypography>
              <MDTypography variant="h6" color="white" fontWeight="medium">
                {formattedExpiry || ""}
              </MDTypography>
            </MDBox>
            <MDBox
              component="img"
              src={cardType === "Visa" ? visaCard : masterCard}
              alt="card type"
              width="60%"
              mt={1}
            />
          </MDBox>
        </MDBox>
      </MDBox>
    </Card>
  );
};

MasterCard.propTypes = {
  card: PropTypes.shape({
    name: PropTypes.string.isRequired,
    brand: PropTypes.string.isRequired,
    last4: PropTypes.string.isRequired,
    exp_month: PropTypes.number.isRequired,
    exp_year: PropTypes.number.isRequired,
  }).isRequired,
};

export default MasterCard;
