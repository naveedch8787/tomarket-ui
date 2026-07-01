import { useState } from "react";
import { Name, Price } from "helper";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MDButton from "components/MDButton";

const actions = [
  { id: "report", name: "Report" },
  { id: "invite", name: "Invite" },
  { id: "data", name: "Data" },
];

function ActionsDropdown({ onSelect, hasEmail }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (e, action) => {
    e.stopPropagation();
    if (action === "data" && !hasEmail) return;
    handleClose();
    onSelect(action);
  };

  return (
    <>
      <MDButton
        color="success"
        variant="gradient"
        size="medium"
        sx={{ fontSize: "12px" }}
        onClick={handleClick}
      >
        Send
      </MDButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={(e) => {
          e?.stopPropagation();
          handleClose();
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {actions.map((action) => {
          const disabled = action.id === "data" && !hasEmail;

          return (
            <MenuItem
              key={action.id}
              disabled={disabled}
              onClick={(e) => handleAction(e, action.id)}
            >
              {action.name}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}

export const BrandDataTable = (brandDetails, handleAction) => {
  return {
    columns: [
      { Header: "Brand Name", accessor: "brandName", align: "left" },
      { Header: "Contact Name", accessor: "userName", align: "center" },
      { Header: "Contact Email", accessor: "email", align: "center" },
      { Header: "$ Sales", accessor: "totalSales", align: "center" },
      { Header: "Top Rep", accessor: "repName", align: "center" },
      {
        Header: "Action",
        accessor: "action",
        align: "center",
        disableSortBy: true,
      },
    ],
    rows: brandDetails?.map((connection) => {
      const { brandName, userName, email, totalSales, repName } = connection;

      return {
        id: connection.id,
        accountId: connection.accountId,
        brandName: <Name name={brandName || "N/A"} />,
        userName: <Name name={userName || "N/A"} />,
        email: <Name name={email || "N/A"} />,
        totalSales: <Price price={totalSales} />,
        repName: <Name name={repName || "N/A"} />,
        action: (
          <ActionsDropdown
            hasEmail={Boolean(email)}
            onSelect={(actionId) => handleAction(actionId, connection)}
          />
        ),
      };
    }),
  };
};
