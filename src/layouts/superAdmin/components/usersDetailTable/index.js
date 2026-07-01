import { Icon, IconButton } from "@mui/material";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTooltip from "components/MDTooltip";
import { Name, Contact } from "helper";

export const usersDetailTable = (
  users,
  handleImpersonate = {},
  impersonate = true,
  handleUserDeleteOrEdit,
  handleResetPasswordByAdmin
) => {
  const Impersonate = ({ id }) => (
    <MDButton
      variant="contained"
      color="success"
      size="small"
      sx={{ minWidth: "100px", fontSize: "10px" }}
      onClick={() => handleImpersonate(id)}
    >
      Impersonate
    </MDButton>
  );

  const ResetPasswordByAdmin = ({ email }) => (
    <MDButton
      variant="contained"
      color="success"
      size="small"
      sx={{ minWidth: "100px", fontSize: "10px" }}
      onClick={() => handleResetPasswordByAdmin(email)}
    >
      Reset Password
    </MDButton>
  );

  const ActionButton = ({ id, title, icon, color }) => {
    const handleClick = (color, id) => {
      color === "success"
        ? handleUserDeleteOrEdit("Edit", id)
        : handleUserDeleteOrEdit("Delete", id);
    };
    return (
      <MDBox>
        <MDTooltip title={title} arrow={false}>
          <IconButton variant="gradient" color={color} onClick={() => handleClick(color, id)}>
            <Icon>{icon} </Icon>
          </IconButton>
        </MDTooltip>
      </MDBox>
    );
  };

  return {
    columns: [
      { Header: "User Name", accessor: "userName", align: "left" },
      { Header: "User Role", accessor: "role", align: "center", disableSortBy: true },
      { Header: "Email", accessor: "email", align: "center" },
      { Header: "Phone Number", accessor: "contact", align: "center" },
      { Header: "Location", accessor: "location", align: "center" },
      ...(impersonate
        ? [{ Header: "", accessor: "actions", align: "center", disableSortBy: true }]
        : []),
      ...(!impersonate
        ? [{ Header: "", accessor: "actions", align: "center", disableSortBy: true }]
        : []),
    ],
    rows: users?.map((user) => ({
      id: user?.id,
      userName: <Name name={user?.userName} />,
      role: <Name name={user?.role} />,
      email: <Name name={user?.email} />,
      contact: <Contact contact={user?.contact} />,
      location: (
        <Name
          name={[user?.location?.line1, user?.location?.city, user?.location?.country]
            .filter(Boolean)
            .join(", ")}
        />
      ),
      ...(impersonate && {
        actions: (
          <MDBox display="flex" align="center" justify="space-between">
            <MDBox mx={2}>
              <Impersonate id={user?.id} />
            </MDBox>
            <MDBox>
              <ResetPasswordByAdmin email={user?.email} />
            </MDBox>
          </MDBox>
        ),
      }),
      ...(!impersonate && {
        actions: (
          <MDBox display="flex" align="center" justify="space-between">
            <ActionButton id={user?.id} title="Delete User" icon="deleteIcon" color="error" />
            <ActionButton id={user?.id} title="Edit User" icon="editIcon" color="success" />
          </MDBox>
        ),
      }),
    })),
  };
};
