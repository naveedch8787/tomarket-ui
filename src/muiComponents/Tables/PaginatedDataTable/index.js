import { useMemo, useEffect, useState } from "react";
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
import { InputAdornment } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDPagination from "components/MDPagination";
import DataTableBodyCell from "../DataTable/DataTableBodyCell";
import DataTableHeadCell from "../DataTable/DataTableHeadCell";
import { useFunText } from "hooks/useFunText";
import CustomDateFilter from "components/CustomDateFilter";
import { Pagination, entriesPerPageOptions } from "helper";
import { useDefaultUserConfigs } from "hooks/useDefaultUserConfigs";

const PaginatedDataTable = ({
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
}) => {
  const { getFunText } = useFunText();
  const { defaultEntries: defaultEntriesFromConfigs } = useDefaultUserConfigs();
  const defaultValue = defaultEntriesFromConfigs;

  const entries = useMemo(
    () => (entriesPerPage.entries ? entriesPerPage.entries.map(String) : ["30", "50", "100"]),
    [entriesPerPage.entries]
  );

  const columns = useMemo(() => table.columns, [table.columns]);
  const data = useMemo(() => table.rows, [table.rows]);

  const [search, setSearch] = useState(searchValue || "");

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

  const [inputValue, setInputValue] = useState(meta?.currentPage || 1);

  useEffect(() => setPageSize(defaultValue), [defaultValue, setPageSize]);
  useEffect(() => setInputValue(meta?.currentPage || 1), [meta?.currentPage]);

  useEffect(() => {
    if (onSortChange && sortBy.length > 0) {
      const { id, desc } = sortBy[0];
      onSortChange(id, desc ? "DESC" : "ASC");
    }
  }, [sortBy, onSortChange]);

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

  return (
    <TableContainer sx={{ boxShadow: "none" }}>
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

      <Table {...getTableProps()}>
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
            return (
              <TableRow
                key={i}
                {...row.getRowProps()}
                sx={{
                  ":hover": {
                    bgcolor: "#F1F1F1",
                    cursor: onRowClick ? "pointer" : "default",
                  },
                }}
                onClick={() => handleRowClick(row)}
              >
                {row.cells.map((cell, j) => (
                  <DataTableBodyCell
                    key={j}
                    noBorder={noEndBorder && rows.length - 1 === i}
                    align={cell.column.align || "left"}
                    {...cell.getCellProps()}
                    onClick={(e) => {
                      const isClickable = onColumnClick?.columns?.includes(cell.column.id);
                      if (!isClickable) return;
                      e.stopPropagation();
                      handleColumnClick(cell, row);
                    }}
                    sx={{
                      cursor: onColumnClick?.columns?.includes(cell.column.id)
                        ? "pointer"
                        : "inherit",
                    }}
                  >
                    {cell.render("Cell")}
                  </DataTableBodyCell>
                ))}
              </TableRow>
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

      {/* pagination footer */}
      <MDBox
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        p={!showTotalEntries && pageOptions.length === 1 ? 0 : 3}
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
  );
};

PaginatedDataTable.defaultProps = {
  entriesPerPage: { defaultValue: Pagination?.defaultLimit, entries: entriesPerPageOptions },
  canSearch: false,
  showTotalEntries: true,
  pagination: { variant: "gradient", color: "success" },
  noEndBorder: false,
  searchValue: "",
  onColumnClick: null,
};

PaginatedDataTable.propTypes = {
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
};

export default PaginatedDataTable;
