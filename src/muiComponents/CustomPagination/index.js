import React, { useState, useEffect } from "react";
import MDPagination from "components/MDPagination";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import Icon from "@mui/material/Icon";

const CustomPagination = ({ meta, fetchData, showTotalEntries = true }) => {
  const [inputValue, setInputValue] = useState(meta?.currentPage || 1);

  useEffect(() => {
    setInputValue(meta?.currentPage || 1);
  }, [meta?.currentPage]);

  if (!meta || meta?.itemsPerPage <= 1 || meta?.totalItems <= meta?.itemsPerPage) {
    return null;
  }

  const startItem = meta?.totalItems === 0 ? 0 : (meta?.currentPage - 1) * meta?.itemsPerPage + 1;
  const endItem = Math.min(startItem + meta?.itemsPerPage - 1, meta?.totalItems);

  return (
    <MDBox
      display="flex"
      flexDirection={{ xs: "column", sm: "row" }}
      alignItems="center"
      justifyContent="space-between"
    >
      {showTotalEntries && meta.totalItems > 0 && (
        <MDTypography variant="button" color="secondary" fontWeight="regular">
          {`Showing ${startItem} to ${endItem} of ${meta.totalItems} entries`}
        </MDTypography>
      )}

      <MDPagination variant="gradient" color="info">
        {meta?.currentPage > 1 && (
          <MDPagination item onClick={() => fetchData(meta.currentPage - 1)}>
            <Icon sx={{ fontWeight: "bold" }}>chevron_left</Icon>
          </MDPagination>
        )}

        {meta?.totalItems > 0 ? (
          <MDBox width="5rem" mx={1}>
            <MDInput
              inputProps={{
                type: "number",
                min: 1,
                max: meta?.totalPages,
              }}
              value={inputValue}
              onChange={(e) => {
                if (e.target.value) {
                  const newPageNumber = Math?.min(
                    Math?.max(1, parseInt(e.target.value, 10)),
                    meta?.totalPages
                  );
                  setInputValue(newPageNumber);
                } else setInputValue(e?.target?.value);
              }}
              onBlur={() => {
                if (inputValue && inputValue !== meta?.currentPage) {
                  fetchData(inputValue);
                } else {
                  fetchData();
                  setInputValue(1);
                }
              }}
              disabled={meta?.totalItems <= meta?.itemsPerPage}
            />
          </MDBox>
        ) : (
          [...Array(meta?.totalPages)].map((_, index) => (
            <MDPagination
              item
              key={index}
              onClick={() => fetchData(index)}
              active={meta?.currentPage === index + 1}
            >
              {index + 1}
            </MDPagination>
          ))
        )}

        {meta?.currentPage < meta?.totalPages && (
          <MDPagination item onClick={() => fetchData(parseInt(meta?.currentPage) + 1)}>
            <Icon sx={{ fontWeight: "bold" }}>chevron_right</Icon>
          </MDPagination>
        )}
      </MDPagination>
    </MDBox>
  );
};

export default CustomPagination;
