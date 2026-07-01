import { Chip } from "@mui/material";

const StatusChip = ({ status }) => {
  const statusMap = {
    low: { label: "Low", color: "error" },
    nearLow: { label: "Near Low", color: "warning" },
    sufficient: { label: "Sufficient", color: "success" },
  };

  return statusMap[status] ? (
    <Chip label={statusMap[status].label} color={statusMap[status].color} variant="filled" />
  ) : (
    <Chip label="N/A" color="default" variant="filled" />
  );
};

export default StatusChip;
