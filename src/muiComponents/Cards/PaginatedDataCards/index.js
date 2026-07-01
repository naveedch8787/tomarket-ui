import React, { useMemo, useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Checkbox,
  InputAdornment,
  Icon,
  Autocomplete,
} from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import CustomDateFilter from "components/CustomDateFilter";
import { useFunText } from "hooks/useFunText";
import MDTypography from "components/MDTypography";
import { Pagination } from "helper";
import MDPagination from "components/MDPagination";
import useColumnClick from "hooks/useColumnClick";

const getCellText = (cellValue) => {
  if (cellValue === null || cellValue === undefined) return "";
  return cellValue?.props?.name || "Not available";
};

const PaginatedDataCards = ({
  name = "entries",
  entriesPerPage,
  defaultEntries,
  showTotalEntries,
  fetchData,
  meta,
  pagination,
  table,
  canSearch,
  canDateFilter,
  onChangeDateFilter,
  dateRangeValue,
  onSearch,
  onEntriesPerPageChange,
  searchValue,
  onRowClick,
}) => {
  const { getFunText } = useFunText();
  const { handleColumnClick } = useColumnClick();

  const columns = useMemo(() => table.columns, [table.columns]);
  const data = useMemo(() => table.rows, [table.rows]);
  const [search, setSearch] = useState(searchValue || "");
  const [inputValue, setInputValue] = useState(meta?.currentPage || 1);

  const entries = useMemo(
    () => (entriesPerPage?.entries ? entriesPerPage.entries.map(String) : ["30", "50", "100"]),
    [entriesPerPage.entries]
  );

  const onSearchChange = (value) => {
    setSearch(value);
    if (onSearch) onSearch(value);
  };

  const handleRowClickInternal = (rowData) => {
    if (onRowClick) onRowClick(rowData);
  };

  useEffect(() => setInputValue(meta?.currentPage || 1), [meta?.currentPage]);

  return (
    <MDBox>
      <MDBox>
        {(canSearch || canDateFilter) && (
          <MDBox
            display="flex"
            gap={2}
            mb={2}
            flexWrap="wrap"
            justifyContent="flex-end"
            alignItems="center"
            paddingRight={4}
          >
            {canSearch && (
              <MDInput
                placeholder="Search..."
                value={search}
                size="large"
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
                sx={{ width: "200px" }}
              />
            )}
            {canDateFilter && (
              <CustomDateFilter value={dateRangeValue} onChange={onChangeDateFilter} />
            )}
          </MDBox>
        )}

        {data.length === 0 ? (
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
        ) : (
          <MDBox
            display="grid"
            gridTemplateColumns="repeat(auto-fill, minmax(280px, 1fr))"
            gap={3}
            px={{ xs: 2, sm: 3, md: 4 }}
            pb={4}
          >
            {data.map((row, idx) => (
              <Card
                key={row.id || idx}
                onClick={() => handleRowClickInternal(row)}
                sx={{
                  cursor: onRowClick ? "pointer" : "default",
                  borderRadius: "16px",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
                  transition: "all 0.25s ease",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",

                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 14px 40px rgba(0,0,0,0.12)",
                  },
                }}
              >
                <CardContent>
                  {columns.map((col, colIdx) => {
                    const cellText = getCellText(row[col.accessor]);
                    return (
                      <MDBox
                        key={colIdx}
                        display="flex"
                        justifyContent="space-between"
                        mb={colIdx === columns.length - 1 ? 0 : 1}
                      >
                        <Typography variant="subtitle2" color="text.secondary">
                          {col.Header}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.primary"
                          sx={{
                            maxWidth: "140px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            textAlign: "right",
                          }}
                          title={cellText}
                          // onClick={(e) => {
                          //   e.stopPropagation();
                          //   handleColumnClick(col.accessor, row);
                          // }}
                        >
                          {row[col.accessor]}
                        </Typography>
                      </MDBox>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </MDBox>
        )}
        {meta?.totalItems > 0 && (
          <MDBox
            display="flex"
            flexDirection={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            mt={3}
            px={4}
          >
            {showTotalEntries && (
              <MDBox mb={{ xs: 4, sm: 2 }} display="flex" alignItems="center" gap={1}>
                <MDTypography variant="button" color="secondary">
                  {`Showing ${(meta.currentPage - 1) * meta.itemsPerPage + 1} to ${Math.min(
                    meta.currentPage * meta.itemsPerPage,
                    meta.totalItems
                  )} of ${meta.totalItems} ${name}`}
                </MDTypography>

                <Autocomplete
                  disableClearable
                  value={String(meta.itemsPerPage)}
                  options={entries}
                  size="small"
                  sx={{ width: "4rem" }}
                  onChange={(_, newValue) => {
                    onEntriesPerPageChange(Number(newValue));
                  }}
                  renderInput={(params) => (
                    <MDInput {...params} inputProps={{ ...params.inputProps, readOnly: true }} />
                  )}
                />
              </MDBox>
            )}

            {meta.totalPages > 1 && (
              <MDPagination
                variant={pagination?.variant || "gradient"}
                color={pagination?.color || "info"}
              >
                {meta.currentPage > 1 && (
                  <MDPagination item onClick={() => fetchData(meta.currentPage - 1)}>
                    <Icon sx={{ fontWeight: "bold" }}>chevron_left</Icon>
                  </MDPagination>
                )}

                <MDBox width="5rem" mx={1} mb={2}>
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
        )}
      </MDBox>
    </MDBox>
  );
};
PaginatedDataCards.defaultProps = {
  entriesPerPage: { defaultValue: 30, entries: [30, 50, 100] },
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

PaginatedDataCards.propTypes = {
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
  canSearch: PropTypes.bool,
  canDateFilter: PropTypes.bool,
  onChangeDateFilter: PropTypes.func,
  dateRangeValue: PropTypes.object,
  onSearch: PropTypes.func,
  searchValue: PropTypes.string,
  onRowClick: PropTypes.func,
};

export default PaginatedDataCards;
