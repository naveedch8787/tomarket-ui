import React from "react";
import PropTypes from "prop-types";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import { Accordion, AccordionDetails } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DataTableBodyCell from "muiComponents/Tables/DataTable/DataTableBodyCell";

const ExpandedRowContainer = ({
  rowId,
  isExpanded,
  columnsCount,
  subColumns,
  subRows,
  onColumnClick,
}) => {
  return (
    <TableRow>
      <DataTableBodyCell
        colSpan={columnsCount}
        sx={{
          p: 0,
          borderBottom: "none",
          backgroundColor: "transparent",
        }}
      >
        <Accordion
          expanded={isExpanded}
          disableGutters
          elevation={0}
          sx={{
            transition: "all 0.25s ease-in-out",
            backgroundColor: "transparent",
            "& .MuiAccordion-region": { transition: "all 0.25s ease-in-out" },
            "&:before": { display: "none" },
          }}
        >
          <AccordionDetails sx={{ p: 0, pointerEvents: "auto" }}>
            {isExpanded && (
              <MDBox sx={{ backgroundColor: "#FAFAFA" }}>
                {subColumns.length > 0 && subRows?.[rowId]?.length > 0 ? (
                  <Table
                    size="small"
                    sx={{
                      tableLayout: "fixed",
                      borderCollapse: "collapse",
                      width: "100%",
                      "& th, & td": {
                        px: 1.5,
                        verticalAlign: "middle",
                      },
                    }}
                  >
                    <TableBody>
                      <TableRow
                        sx={{
                          backgroundColor: "#F2F2F2",
                          "& td": {
                            fontWeight: "bold",
                            fontSize: "0.75rem",
                            borderBottom: "1px solid #E0E0E0",
                            textAlign: "center",
                          },
                        }}
                      >
                        {subColumns.map((col, idx) => (
                          <DataTableBodyCell key={idx} align={col.align || "center"}>
                            {col.Header}
                          </DataTableBodyCell>
                        ))}
                      </TableRow>

                      {subRows[rowId].map((subRow, idx) => (
                        <TableRow
                          key={idx}
                          sx={{
                            backgroundColor: "#fafafaff",
                            transition: "background-color 0.2s ease-in-out",
                            "&:hover": { backgroundColor: "#F1F1F1" },
                            cursor: onColumnClick ? "pointer" : "default",
                          }}
                        >
                          {subColumns.map((col, colIdx) => {
                            const isClickable = onColumnClick?.columns?.includes(col.accessor);
                            return (
                              <DataTableBodyCell
                                key={colIdx}
                                align={col.align || "center"}
                                onClick={(e) => {
                                  if (!isClickable) return;
                                  e.stopPropagation();
                                  onColumnClick.handler(col.accessor, subRow);
                                }}
                                sx={{
                                  fontSize: "0.75rem",
                                  color: "#555555ff",
                                  borderBottom: "1px solid #E0E0E0",
                                  textAlign: "center",
                                  cursor: isClickable ? "pointer" : "inherit",
                                }}
                              >
                                {subRow[col.accessor] ?? ""}
                              </DataTableBodyCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <MDBox p={2} display="flex" justifyContent="center" alignItems="center">
                    <MDTypography variant="caption" color="secondary" textAlign="center">
                      {subRows?.[rowId]?.length === 0 ? "No data available" : "Loading sub data..."}
                    </MDTypography>
                  </MDBox>
                )}
              </MDBox>
            )}
          </AccordionDetails>
        </Accordion>
      </DataTableBodyCell>
    </TableRow>
  );
};

ExpandedRowContainer.propTypes = {
  rowId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  isExpanded: PropTypes.bool.isRequired,
  columnsCount: PropTypes.number.isRequired,
  subColumns: PropTypes.array.isRequired,
  subRows: PropTypes.object.isRequired,
  onColumnClick: PropTypes.shape({
    columns: PropTypes.array,
    handler: PropTypes.func,
  }),
};

export default React.memo(ExpandedRowContainer);
