import { formatDistanceToNow } from "date-fns";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

const FetchInvoicesButton = ({ user, lastSync, onRefetch, source = true }) => {
  if (!user?.isSuperAdmin || !source) return null;

  return (
    <MDBox mr={2} display="flex" alignItems="center">
      {lastSync && (
        <MDTypography mr={2} variant="caption" style={{ opacity: 0.9 }}>
          Last Sync {formatDistanceToNow(new Date(lastSync), { addSuffix: true })}
        </MDTypography>
      )}
      <MDButton variant="contained" color="success" onClick={onRefetch}>
        Fetch Invoices
      </MDButton>
    </MDBox>
  );
};

export default FetchInvoicesButton;
