import React, { useMemo, useEffect, useState, Fragment, useRef } from "react";
import PropTypes from "prop-types";
import { useTable, usePagination, useGlobalFilter, useSortBy, useRowSelect } from "react-table";

import Table from "@mui/material/Table";
import Checkbox from "@mui/material/Checkbox";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Icon from "@mui/material/Icon";
import Autocomplete from "@mui/material/Autocomplete";
import CancelIcon from "@mui/icons-material/Cancel";
import { Accordion, AccordionSummary, AccordionDetails, InputAdornment } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDPagination from "components/MDPagination";
import DataTableBodyCell from "../DataTable/DataTableBodyCell";
import DataTableHeadCell from "../DataTable/DataTableHeadCell";
import { useFunText } from "hooks/useFunText";
import CustomDateFilter from "components/CustomDateFilter";
import ExpandedColumnsContainer from "./ExpandedColumns";
import ExpandedRowContainer from "./ExpandedRow";
import { entriesPerPageOptions, Pagination } from "helper";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const PaginatedDataTableWithAccordion = ({
  name = "entries",
  entriesPerPage,
  defaultEntries,
  canSearch,
  showTotalEntries,
  table,
  pagination,
  noEndBorder,
  showCheckbox,
  onRowClick,
  onColumnClick,
  fetchData,
  meta,
  onSearch,
  onEntriesPerPageChange,
  onSortChange,
  handleSelectAll,
  selectAll = false,
  isSelectAllChecked = false,
  canDateFilter,
  onChangeDateFilter,
  dateRangeValue,
  searchValue,
  isExpandable = false,
  subColumns = [],
  fetchSubRows,
  hasSubTable = false,
  metricView,
}) => {
  const { getFunText } = useFunText();
  const { defaultEntries: defaultEntriesFromConfigs } = useDefaultUserConfigs();
  const defaultValue = defaultEntriesFromConfigs;

  const entries = useMemo(
    () => (entriesPerPage?.entries ? entriesPerPage.entries.map(String) : ["30", "50", "100"]),
    [entriesPerPage.entries]
  );

  const columns = useMemo(() => table.columns, [table.columns]);
  const data = useMemo(() => table.rows, [table.rows]);

  const [search, setSearch] = useState(searchValue || "");
  const [subRows, setSubRows] = useState({});
  const [isAccordionOpen, setIsAccordionOpen] = useState(Boolean(isExpandable));
  const [expandedCells, setExpandedCells] = useState({});
  const [expandedColumnData, setExpandedColumnData] = useState({});
  const [expandedRowIndex, setExpandedRowIndex] = useState(null);

  const lastFetchedMetricRef = useRef(metricView);

  const tableInstance = useTable(
    { columns, data, initialState: { pageIndex: 0 }, manualSortBy: true, autoResetSortBy: false },
    useGlobalFilter,
    useSortBy,
    usePagination,
    useRowSelect,
    (hooks) => {
      if (showCheckbox) {
        hooks.visibleColumns.push((cols) => [
          {
            id: "selection",
            Header: ({ getToggleAllRowsSelectedProps }) => (
              <Checkbox {...getToggleAllRowsSelectedProps()} />
            ),
            Cell: ({ row }) => (
              <Checkbox onClick={(e) => e.stopPropagation()} {...row.getToggleRowSelectedProps()} />
            ),
            disableSortBy: true,
          },
          ...cols,
        ]);
      }
    }
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    rows,
    page,
    pageOptions,
    setPageSize,
    state: { pageSize, sortBy },
  } = tableInstance;

  const pageRef = useRef(page);
  const fetchSubRowsRef = useRef(fetchSubRows);

  // Avoid infinite render loops: react-table recreates `page` every render, so we store it in a ref.
  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  // Keep the latest fetchSubRows without making effects depend on it.
  useEffect(() => {
    fetchSubRowsRef.current = fetchSubRows;
  }, [fetchSubRows]);

  const [inputValue, setInputValue] = useState(meta?.currentPage || 1);

  useEffect(() => setPageSize(defaultValue), [defaultValue, setPageSize]);

  useEffect(() => setInputValue(meta?.currentPage || 1), [meta?.currentPage]);

  useEffect(() => {
    setIsAccordionOpen(Boolean(isExpandable));
  }, [isExpandable]);

  useEffect(() => {
    setExpandedRowIndex(null);
  }, [dateRangeValue]);

  useEffect(() => {
    if (onSortChange && sortBy.length > 0) {
      const { id, desc } = sortBy[0];
      onSortChange(id, desc ? "DESC" : "ASC");
    }
  }, [sortBy, onSortChange]);

  useEffect(() => {
    if (expandedRowIndex === null || !hasSubTable) return;

    const currentFetchSubRows = fetchSubRowsRef.current;
    if (!currentFetchSubRows) return;

    const row = pageRef.current?.[expandedRowIndex];
    if (!row) return;

    const rowData = row.original;
    const rowId = rowData?.id;

    setSubRows((prev) => ({ ...prev, [rowId]: undefined }));

    currentFetchSubRows(rowData, metricView)
      .then((fetchedSubRows) => setSubRows((prev) => ({ ...prev, [rowId]: fetchedSubRows || [] })))
      .catch((err) => {
        console.error(err);
        setSubRows((prev) => ({ ...prev, [rowId]: [] }));
      });
  }, [metricView, expandedRowIndex, hasSubTable]);

  const handleRowClick = (row) => {
    if (!onRowClick) return;

    const rowData = row.cells.reduce((acc, cell) => {
      acc[cell.column.id] = extractValue(cell.value);
      return acc;
    }, {});

    rowData.id = Number(row.original?.id ?? null);
    if (row.original?.accountId) rowData.accountId = Number(row.original.accountId);
    if (row.original?.brandId) rowData.brandId = Number(row.original.brandId);
    if (row.original?.distributorId) rowData.distributorId = Number(row.original.distributorId);

    onRowClick(rowData);
  };

  const handleColumnClick = (cell, row) => {
    if (!onColumnClick || !onColumnClick.columns?.includes(cell.column.id)) {
      return;
    }
    const rowData = { ...row.original };
    onColumnClick.handler(cell.column.id, rowData);
  };

  const extractValue = (val) => {
    if (val?.$$typeof === Symbol.for("react.element")) {
      return val.props.children ?? val.props.id ?? Object.values(val.props)[0] ?? null;
    }
    return val;
  };

  const onSearchChange = (value) => {
    setSearch(value);
    if (onSearch) onSearch(value);
  };

  const setSortedValue = (column) =>
    column.isSorted ? (column.isSortedDesc ? "desc" : "asc") : "none";

  const toggleCellExpand = async (rowId, columnId) => {
    const isCurrentlyExpanded = expandedCells?.[rowId]?.[columnId];

    if (!isCurrentlyExpanded && fetchSubRows) {
      try {
        const rowData = data.find((row) => row.id === rowId);
        const columnData = await fetchSubRows(rowData, columnId);
        setExpandedColumnData((prev) => ({
          ...prev,
          [`${rowId}-${columnId}`]: columnData || [],
        }));
      } catch (err) {
        console.error(`Error fetching column data for row ${rowId}, column ${columnId}:`, err);
        setExpandedColumnData((prev) => ({
          ...prev,
          [`${rowId}-${columnId}`]: null,
        }));
      }
    }

    setExpandedCells((prev) => ({
      ...prev,
      [rowId]: {
        ...prev[rowId],
        [columnId]: !isCurrentlyExpanded,
      },
    }));
  };

  const handleExpandClick = (rowIndex) => {
    const row = page[rowIndex];
    if (!row) return;

    if (expandedRowIndex === rowIndex) {
      setExpandedRowIndex(null);
      return;
    }

    setExpandedRowIndex(rowIndex);
    lastFetchedMetricRef.current = metricView;
  };

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={isAccordionOpen}
      onChange={(_, expanded) => setIsAccordionOpen(expanded)}
      sx={{
        "&:before": { display: "none" },
        boxShadow: "none",
        border: "none",
        "&.Mui-expanded": { margin: 0 },
      }}
    >
      <AccordionSummary
        expandIcon={null}
        sx={{
          borderBottom: "none",
          "&.Mui-expanded": { minHeight: "48px" },
          "& .MuiAccordionSummary-content.Mui-expanded": { margin: 0 },
          "& .MuiAccordionSummary-content": { alignItems: "center", display: "flex", gap: 1 },
          cursor: "pointer",
        }}
      >
        <MDBox display="flex" alignItems="center" gap={1}>
          <MDTypography variant="h4">{name}</MDTypography>
          <KeyboardArrowDownIcon
            sx={{
              fontSize: "1.6rem",
              transform: isAccordionOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.22s cubic-bezier(.2,.7,.2,1)",
              transformOrigin: "center center",
              display: "block",
              lineHeight: 0,
              ml: 0.5,
              pointerEvents: "none",
            }}
            aria-hidden
          />
        </MDBox>
      </AccordionSummary>
      <AccordionDetails>
        <TableContainer
          sx={{
            boxShadow: "none",
            width: "100%",
            overflowX: "visible",
            overflowY: "visible",
            paddingRight: "20px",
          }}
        >
          {(entriesPerPage || canSearch) && (
            <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
              <MDBox ml="auto" gap={2} display="flex" alignItems="center">
                {canSearch && (
                  <MDInput
                    sx={{ width: "12rem" }}
                    placeholder="Search..."
                    value={search || ""}
                    size="large"
                    fullWidth
                    onChange={({ target }) => onSearchChange(target.value)}
                    InputProps={{
                      endAdornment: search && (
                        <InputAdornment position="end">
                          <CancelIcon
                            onClick={() => onSearchChange("")}
                            sx={{ cursor: "pointer", fontSize: "1.2rem" }}
                          />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
                {canDateFilter && (
                  <CustomDateFilter onChange={onChangeDateFilter} value={dateRangeValue} />
                )}
              </MDBox>
            </MDBox>
          )}

          {selectAll && (
            <MDBox ml={7} display="flex" alignItems="center" gap={1}>
              <Checkbox onChange={handleSelectAll} checked={isSelectAllChecked} />
              <MDTypography variant="caption" fontWeight="medium">
                Select All
              </MDTypography>
            </MDBox>
          )}

          <Table
            {...getTableProps()}
            sx={{
              tableLayout: "fixed",
              borderCollapse: "collapse",
              "& th, & td": { px: 1.5, verticalAlign: "middle" },
            }}
          >
            <MDBox component="thead">
              {headerGroups.map((hg, i) => (
                <TableRow key={i} {...hg.getHeaderGroupProps()}>
                  {hg.headers.map((col, j) => (
                    <DataTableHeadCell
                      key={j}
                      {...col.getHeaderProps(col.getSortByToggleProps())}
                      width={col.width || "auto"}
                      align={col.align || "left"}
                      sorted={setSortedValue(col)}
                      disableSortBy={col.canSort}
                      sx={{ width: col.width || "auto", minWidth: col.minWidth || "auto" }}
                    >
                      {col.render("Header")}
                    </DataTableHeadCell>
                  ))}
                </TableRow>
              ))}
            </MDBox>

            <TableBody {...getTableBodyProps()}>
              {page.map((row, i) => {
                prepareRow(row);
                const rowId = row.original.id;
                const isExpanded = expandedRowIndex === i;
                const rowIsExpandable = hasSubTable;

                return (
                  <Fragment key={rowId || i}>
                    <TableRow
                      {...row.getRowProps()}
                      sx={{
                        transition: "background-color 0.2s ease-in-out",
                        "&:hover": {
                          bgcolor: "#F1F1F1",
                          cursor: onRowClick ? "pointer" : "default",
                        },
                      }}
                      onClick={() => handleRowClick(row)}
                    >
                      {row.cells.map((cell, j) => {
                        const rowId = row.original.id;
                        const colId = cell.column.id;
                        const isCellExpanded = expandedCells?.[rowId]?.[colId] ?? false;

                        return (
                          <DataTableBodyCell
                            key={j}
                            noBorder={noEndBorder && rows.length - 1 === i}
                            align={cell.column.align || "left"}
                            {...cell.getCellProps()}
                            sx={{
                              cursor: onColumnClick?.columns?.includes(colId)
                                ? "pointer"
                                : cell.column.canExpandCell
                                ? "pointer"
                                : "inherit",
                            }}
                            onClick={(e) => {
                              const isClickable = onColumnClick?.columns?.includes(colId);

                              if (isClickable) {
                                e.stopPropagation();
                                handleColumnClick(cell, row);
                                return;
                              }

                              if (cell.column.canExpandCell) {
                                e.stopPropagation();
                                toggleCellExpand(rowId, colId);
                              }
                            }}
                          >
                            <MDBox
                              display="flex"
                              alignItems="center"
                              justifyContent="space-between"
                            >
                              {j === 0 && rowIsExpandable ? (
                                <MDBox display="flex" alignItems="center">
                                  <Icon
                                    sx={{
                                      mr: 1,
                                      fontSize: "1rem",
                                      transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                                      transition: "transform 0.2s ease-in-out",
                                      cursor: "pointer",
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleExpandClick(i);
                                    }}
                                  >
                                    chevron_right
                                  </Icon>
                                  {/* Cell content */}
                                  {cell.render("Cell")}
                                </MDBox>
                              ) : (
                                <MDBox>{cell.render("Cell")}</MDBox>
                              )}

                              {cell.column.canExpandCell && (
                                <KeyboardArrowDownIcon
                                  sx={{
                                    fontSize: "1.2rem",
                                    marginLeft: "2px",
                                    transition: "transform 0.25s ease",
                                    transform: isCellExpanded ? "rotate(180deg)" : "rotate(0deg)",
                                    cursor: "pointer",
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleCellExpand(rowId, colId);
                                  }}
                                />
                              )}
                            </MDBox>
                          </DataTableBodyCell>
                        );
                      })}
                    </TableRow>

                    {/* Column Expansion Sub-Table */}
                    {expandedCells?.[rowId] &&
                      Object.keys(expandedCells[rowId]).some(
                        (colId) => expandedCells[rowId][colId]
                      ) && (
                        <ExpandedColumnsContainer
                          rowId={rowId}
                          columns={columns}
                          expandedCells={expandedCells}
                          expandedColumnData={expandedColumnData}
                          fetchSubRows={fetchSubRows}
                          rowData={row.original}
                        />
                      )}

                    {/* Row Expansion Sub-Table */}
                    {isExpanded && rowIsExpandable && (
                      <ExpandedRowContainer
                        rowId={rowId}
                        isExpanded={isExpanded}
                        columnsCount={columns.length}
                        subColumns={subColumns}
                        subRows={subRows}
                        onColumnClick={onColumnClick}
                      />
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>

          {page.length === 0 && (
            <MDBox
              sx={{ height: 120 }}
              mt={6}
              display="flex"
              justifyContent="center"
              alignItems="center"
            >
              <MDTypography variant="p" color="secondary">
                {getFunText("emptyTable", { TableName: name })}
              </MDTypography>
            </MDBox>
          )}

          <MDBox
            display="flex"
            flexDirection={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
          >
            {showTotalEntries && meta?.totalItems > 0 && (
              <MDBox mb={{ xs: 3, sm: 0 }} display="flex" alignItems="center" gap={1}>
                <MDTypography variant="button" color="secondary">
                  {`Showing ${(meta.currentPage - 1) * meta.itemsPerPage + 1} to ${Math.min(
                    meta.currentPage * meta.itemsPerPage,
                    meta.totalItems
                  )} of ${meta.totalItems} ${name}`}
                </MDTypography>
                <Autocomplete
                  disableClearable
                  value={pageSize.toString()}
                  options={entries}
                  onChange={(_, newValue) => {
                    setPageSize(Number(newValue));
                    onEntriesPerPageChange(Number(newValue));
                  }}
                  size="small"
                  sx={{ width: "4rem" }}
                  renderInput={(params) => (
                    <MDInput {...params} inputProps={{ ...params.inputProps, readOnly: true }} />
                  )}
                />
              </MDBox>
            )}

            {meta?.totalItems > 1 && (
              <MDPagination
                variant={pagination.variant || "gradient"}
                color={pagination.color || "info"}
              >
                {meta.currentPage > 1 && (
                  <MDPagination item onClick={() => fetchData(meta.currentPage - 1)}>
                    <Icon sx={{ fontWeight: "bold" }}>chevron_left</Icon>
                  </MDPagination>
                )}

                <MDBox width="5rem" mx={1}>
                  <MDInput
                    type="number"
                    inputProps={{ min: 1, max: meta.totalPages }}
                    value={inputValue}
                    onChange={(e) => {
                      const val = e.target.value ? Math.min(+e.target.value, meta.totalPages) : "";
                      setInputValue(val);
                      if (val) fetchData(val);
                    }}
                    onBlur={() => {
                      if (inputValue !== meta.currentPage) fetchData(inputValue);
                      else setInputValue(meta.currentPage);
                    }}
                    disabled={meta.totalItems <= meta.itemsPerPage}
                  />
                </MDBox>

                {meta.currentPage < meta.totalPages && (
                  <MDPagination item onClick={() => fetchData(meta.currentPage + 1)}>
                    <Icon sx={{ fontWeight: "bold" }}>chevron_right</Icon>
                  </MDPagination>
                )}
              </MDPagination>
            )}
          </MDBox>
        </TableContainer>
      </AccordionDetails>
    </Accordion>
  );
};

PaginatedDataTableWithAccordion.defaultProps = {
  entriesPerPage: { defaultValue: Pagination.defaultLimit, entries: entriesPerPageOptions },
  canSearch: false,
  showTotalEntries: true,
  pagination: { variant: "gradient", color: "success" },
  noEndBorder: false,
  searchValue: "",
  onColumnClick: null,
  isExpandable: false,
  subColumns: [],
  fetchSubRows: PropTypes.func,
};

PaginatedDataTableWithAccordion.propTypes = {
  entriesPerPage: PropTypes.oneOfType([
    PropTypes.shape({
      defaultValue: PropTypes.number,
      entries: PropTypes.arrayOf(PropTypes.number),
    }),
    PropTypes.bool,
  ]),
  canSearch: PropTypes.bool,
  showTotalEntries: PropTypes.bool,
  table: PropTypes.shape({
    columns: PropTypes.array.isRequired,
    rows: PropTypes.array.isRequired,
  }).isRequired,
  pagination: PropTypes.shape({
    variant: PropTypes.oneOf(["contained", "gradient"]),
    color: PropTypes.oneOf([
      "primary",
      "secondary",
      "info",
      "success",
      "warning",
      "error",
      "dark",
      "light",
    ]),
  }),
  noEndBorder: PropTypes.bool,
  onSearch: PropTypes.func,
  onSortChange: PropTypes.func,
  searchValue: PropTypes.string,
  subColumns: PropTypes.array,
  fetchSubRows: PropTypes.func,
  subColumns: PropTypes.arrayOf(
    PropTypes.shape({
      Header: PropTypes.string.isRequired,
      accessor: PropTypes.string.isRequired,
      align: PropTypes.string,
      canExpandCell: PropTypes.bool,
      renderExpanded: PropTypes.func,
    })
  ),
  isExpandable: PropTypes.bool,
  hasSubTable: PropTypes.bool,
  metricView: PropTypes.string,
};

export default PaginatedDataTableWithAccordion;
