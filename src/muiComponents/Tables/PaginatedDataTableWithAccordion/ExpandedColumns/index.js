import React, { useEffect } from "react";
import PropTypes from "prop-types";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DataTableBodyCell from "muiComponents/Tables/DataTable/DataTableBodyCell";
import useColumnClick from "hooks/useColumnClick";

const ExpandedColumnsContainer = ({
  rowId,
  columns,
  expandedCells,
  expandedColumnData,
  fetchSubRows,
  rowData,
}) => {
  const { handleColumnClick } = useColumnClick();

  const expandedColumns = columns.filter((col) => {
    const colId = col.id || col.accessor;
    return expandedCells?.[rowId]?.[colId] && col.canExpandCell && col.renderExpanded;
  });

  if (expandedColumns.length === 0) return null;

  const maxItems = Math.max(
    ...expandedColumns.map((col) => {
      const key = `${rowId}-${col.id || col.accessor}`;
      const data = expandedColumnData[key] || [];
      return data.length;
    }),
    1
  );

  return (
    <TableRow key={`${rowId}-expanded`}>
      <DataTableBodyCell
        colSpan={columns.length}
        sx={{
          p: 0,
          border: "none",
          backgroundColor: "transparent",
          overflow: "visible",
        }}
      >
        <MDBox
          sx={{
            display: "flex",
            flexDirection: "row",
            backgroundColor: "#FAFAFA",
            overflowX: "visible",
            "& > div": {
              display: "flex",
              flexDirection: "column",
              minHeight: "120px",
              border: "1px solid #e0e0e0",
              borderRadius: "4px",
              backgroundColor: "white",
              flex: 1,
              marginRight: 1,
            },
          }}
        >
          {expandedColumns.map((col) => {
            const colId = col.id || col.accessor;
            const key = `${rowId}-${colId}`;
            const columnData = expandedColumnData[key];
            const isLoading = fetchSubRows && columnData === undefined;

            const expandedContent = col.renderExpanded?.(rowData, columnData) || [];

            return (
              <MDBox
                key={colId}
                sx={{
                  width: "100%",
                  height: "100%",
                  "& table": {
                    width: "100%",
                    tableLayout: "fixed",
                  },
                }}
              >
                {isLoading ? (
                  <MDBox p={2} display="flex" alignItems="center" justifyContent="center" flex={1}>
                    <MDTypography variant="caption" color="textSecondary">
                      Loading...
                    </MDTypography>
                  </MDBox>
                ) : expandedContent.length === 0 ? (
                  <MDBox p={2} display="flex" alignItems="center" justifyContent="center" flex={1}>
                    <MDTypography variant="caption" color="textSecondary">
                      No data
                    </MDTypography>
                  </MDBox>
                ) : (
                  <Table
                    size="small"
                    sx={{
                      tableLayout: "auto",
                      width: "100%",
                      flex: 1,
                      borderCollapse: "collapse",
                    }}
                  >
                    <TableBody>
                      {expandedContent.map((item, idx) => (
                        <TableRow
                          key={`${rowId}-${colId}-${idx}`}
                          sx={{
                            backgroundColor: item.key === "header" ? "#F2F2F2" : "transparent",
                            height: "36px",
                            transition: "background-color 0.2s ease",
                            "&:hover": {
                              backgroundColor: "#f9f9f9",
                              cursor: "pointer",
                            },
                          }}
                          onClick={() => {
                            if (item.key === "header") return;

                            handleColumnClick(item.content.clickKey, {
                              [item.content.idKey]: item.content.idValue,
                            });
                          }}
                        >
                          <DataTableBodyCell
                            sx={{
                              fontSize: "0.75rem",
                              py: 0.5,
                              px: 1.5,
                              borderBottom: "1px solid #e0e0e0",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                whiteSpace: "normal",
                                overflow: "visible",
                                zIndex: 1000,
                                position: "relative",
                                boxShadow: "0 0 10px rgba(0,0,0,0.1)",
                                cursor: "pointer",
                                maxWidth: "none",
                                minWidth: "auto",
                              },
                            }}
                          >
                            {item.key === "header" ? item.content : item.content.label}
                          </DataTableBodyCell>
                        </TableRow>
                      ))}
                      {Array.from({
                        length: maxItems - expandedContent.length,
                      }).map((_, i) => (
                        <TableRow key={`${rowId}-${colId}-fill-${i}`}>
                          <DataTableBodyCell sx={{ py: 0.5 }}>&nbsp;</DataTableBodyCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </MDBox>
            );
          })}
        </MDBox>
      </DataTableBodyCell>
    </TableRow>
  );
};

ExpandedColumnsContainer.propTypes = {
  rowId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  columns: PropTypes.array.isRequired,
  expandedCells: PropTypes.object.isRequired,
  expandedColumnData: PropTypes.object.isRequired,
  fetchSubRows: PropTypes.func,
  rowData: PropTypes.object.isRequired,
};

export default React.memo(ExpandedColumnsContainer);
