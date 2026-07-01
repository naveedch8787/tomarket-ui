import { formatDistanceToNow } from "date-fns";
import { Card } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

const FeedCard = ({ lastUpdated }) => (
  <Card>
    <MDBox p={3} display="flex" justifyContent="space-between" alignItems="center">
      <MDBox display="flex" justifyContent="space-between">
        <MDTypography variant="h5" gutterBottom>
          Feed
        </MDTypography>
        {lastUpdated && (
          <MDTypography p={1} variant="caption" style={{ opacity: 0.9 }}>
            Last updated :{formatDistanceToNow(new Date(lastUpdated), { addSuffix: true })}
          </MDTypography>
        )}
      </MDBox>
    </MDBox>
  </Card>
);

export default FeedCard;
