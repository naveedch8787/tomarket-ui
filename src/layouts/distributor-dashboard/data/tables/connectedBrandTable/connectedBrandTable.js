import { Name } from "helper";
import StatusChip from "helper/statusChip";

export const connectedBrandTable = (brandDetails) => {
  return {
    columns: [
      { Header: "Brand Name", accessor: "brandName", align: "left" },
      { Header: "Inventory Status", accessor: "inventoryStatus", align: "center" },
      { Header: "Contact Name", accessor: "userName", align: "center" },
      { Header: "Contact Email", accessor: "email", align: "center" },
    ],
    rows: brandDetails?.map((connection) => {
      const { brandName, brandInventoryStatus, userName, email } = connection;

      return {
        id: connection.id,
        brandName: <Name name={brandName || "N/A"} />,
        inventoryStatus: <StatusChip status={brandInventoryStatus || "N/A"} />,
        userName: <Name name={userName || "N/A"} />,
        email: <Name name={email || "N/A"} />,
      };
    }),
  };
};
