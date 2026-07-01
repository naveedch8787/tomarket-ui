import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { formatDollarAmount } from "./dollarAmountFormatter";

export const Name = ({ name = "", varient = "caption", fontWeight = "medium", onClick }) => {
  return (
    <>
      {name !== undefined && name !== null && name !== "" ? (
        <MDTypography variant={varient} fontWeight={fontWeight} onClick={onClick}>
          {String(name)}
        </MDTypography>
      ) : null}
    </>
  );
};

export const Price = ({ price, varient = "caption", fontWeight = "medium", withSymbol = true }) => {
  return (
    <MDBox display="flex" alignItems="center" lineHeight={1}>
      <MDTypography variant={varient} fontWeight={fontWeight}>
        {formatDollarAmount(price, withSymbol)}
      </MDTypography>
    </MDBox>
  );
};

export const Contact = ({ contact = "", varient = "caption", fontWeight = "medium" }) => {
  return (
    <>
      {contact !== undefined && contact !== null && contact !== "" ? (
        <MDTypography variant={varient} fontWeight={fontWeight}>
          {String("+" + contact)}
        </MDTypography>
      ) : null}
    </>
  );
};

export const handleSorting = (
  columnId,
  sortDirection,
  currentSortBy,
  currentSortOrder,
  setSortBy,
  setSortOrder,
  columnNameMapping = {}
) => {
  const newSortBy = columnNameMapping[columnId] || columnId;
  if (newSortBy !== currentSortBy || sortDirection !== currentSortOrder) {
    setSortBy(newSortBy);
    setSortOrder(sortDirection);
  }
};
