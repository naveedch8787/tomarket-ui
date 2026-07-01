import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";

const UserCard = ({
  userData,
  meta,
  fetchData,
  entriesPerPage,
  handleEntriesPerPageChange,
  onSortChange,
  canSearch,
  handleSearchChange,
}) => (
  <>
    <MDBox p={3}>
      <MDTypography variant="h5" gutterBottom>
        Users
      </MDTypography>
    </MDBox>
    <MDBox>
      <PaginatedDataTable
        name="users"
        table={userData}
        showTotalEntries={true}
        defaultEntries={entriesPerPage}
        isSorted={true}
        noEndBorder
        entriesPerPage={true}
        onEntriesPerPageChange={handleEntriesPerPageChange}
        meta={meta}
        onSortChange={onSortChange}
        fetchData={fetchData}
        canSearch={canSearch}
        onSearch={handleSearchChange}
      />
      {/*  */}
    </MDBox>
  </>
);

export default UserCard;
