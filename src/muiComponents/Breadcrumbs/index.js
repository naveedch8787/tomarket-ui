import { Link } from "react-router-dom";

import PropTypes from "prop-types";

import { Breadcrumbs as MuiBreadcrumbs } from "@mui/material";
import Icon from "@mui/material/Icon";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { useUser } from "context/userContext";

function Breadcrumbs({ icon, title, route, light }) {
  const intermediateRoutes = route.slice(0, -1);
  const { breadcrumbEntity } = useUser();
  let currentPathAccumulator = "";
  let finalBreadcrumbContent = title.replace("-", " ");

  const isNumeric = /^\d+$/.test(title);

  if (
    isNumeric &&
    breadcrumbEntity &&
    breadcrumbEntity.displayName &&
    title === String(breadcrumbEntity.id)
  ) {
    finalBreadcrumbContent = breadcrumbEntity.displayName;
  } else if (!isNumeric) {
    finalBreadcrumbContent = title.replace("-", " ");
  } else {
    finalBreadcrumbContent = "Loading...";
  }

  return (
    <MDBox mr={{ xs: 0, xl: 8 }}>
      <MuiBreadcrumbs
        sx={{
          "& .MuiBreadcrumbs-separator": {
            color: ({ palette: { white, grey } }) => (light ? white.main : grey[600]),
          },
        }}
      >
        <Link to="/dashboard">
          <MDTypography
            component="span"
            variant="body2"
            color={light ? "white" : "dark"}
            opacity={light ? 0.8 : 0.5}
            sx={{ lineHeight: 0 }}
          >
            <Icon>{icon}</Icon>
          </MDTypography>
        </Link>
        {intermediateRoutes.map((el) => {
          currentPathAccumulator += `/${el}`;
          const linkPath = currentPathAccumulator;

          return (
            <Link to={linkPath} key={linkPath}>
              <MDTypography
                component="span"
                variant="button"
                fontWeight="regular"
                textTransform="capitalize"
                color={light ? "white" : "dark"}
                opacity={light ? 0.8 : 0.5}
                sx={{ lineHeight: 0 }}
              >
                {el}
              </MDTypography>
            </Link>
          );
        })}
        <MDTypography
          variant="button"
          fontWeight="regular"
          textTransform="capitalize"
          color={light ? "white" : "dark"}
          sx={{ lineHeight: 0 }}
        >
          {finalBreadcrumbContent}
        </MDTypography>
      </MuiBreadcrumbs>
    </MDBox>
  );
}

Breadcrumbs.defaultProps = {
  light: false,
};

Breadcrumbs.propTypes = {
  icon: PropTypes.node.isRequired,
  title: PropTypes.string.isRequired,
  route: PropTypes.oneOfType([PropTypes.string, PropTypes.array]).isRequired,
  light: PropTypes.bool,
};

export default Breadcrumbs;
