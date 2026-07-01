import { Table, TableBody, TableCell, TableContainer, TableRow, Tooltip } from "@mui/material";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const quarters = ["Q1", "Q2", "Q3", "Q4"];

const styles = {
  tooltip: {
    tooltip: {
      sx: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        color: "#fff",
        fontSize: "0.75rem",
        padding: "6px 8px",
      },
    },
    arrow: {
      sx: {
        color: "rgba(0, 0, 0, 0.8)",
      },
    },
  },
  emptyCell: {
    backgroundColor: "rgb(76, 175, 81, 0.4)",
    border: "1px solid white",
    color: "rgba(0, 0, 0, 0.6)",
    fontSize: "1.1rem",
    fontWeight: 500,
    cursor: "pointer",
    "&:hover": {
      opacity: 0.8,
    },
  },
  filledCell: (color) => ({
    fontSize: "0.8rem",
    backgroundColor: color,
    color: "white",
    border: "1px solid white",
    cursor: "pointer",
    "&:hover": {
      opacity: 0.8,
    },
  }),
  headerCell: {
    fontWeight: "bold",
    fontSize: "1rem",
  },
  rowLabelCell: (view) => ({
    fontWeight: 500,
    border: "none",
    height: view === "quarterly" ? 150 : "auto",
  }),
  topLeftCell: {
    border: "none",
  },
};

const transformData = (apiData, salesReps, view) => {
  const transformed = {};

  salesReps?.forEach((rep) => {
    transformed[rep?.id] = {};
    const repData = apiData[rep.id];

    if (!repData || !Array.isArray(repData)) return;

    repData?.forEach((entry) => {
      const key = view === "monthly" ? months[entry?.month - 1] : quarters[entry?.quarter - 1];
      transformed[rep?.id][key] = {
        percentage: entry?.percentage,
        currentYearSales: entry?.currentYearSales,
        previousYearSales: entry?.previousYearSales,
      };
    });
  });

  return transformed;
};

export default function HeatMap({
  view = "monthly",
  data = {},
  salesReps = [],
  onCellClick = (rep, month, value) => {},
}) {
  const rows = view === "quarterly" ? quarters : months;

  const transformedData = transformData(data, salesReps, view);

  const getCellColor = (value) => {
    const isPositive = value >= 0;
    return isPositive ? "#4CAF50" : "#F44336";
  };

  const getFirstName = (name) => name?.split(" ")?.[0] || "";

  const shouldShowEmptyCell = (cellData) => {
    if (!cellData) return true;

    const { currentYearSales, previousYearSales } = cellData;

    if (currentYearSales === 0 && previousYearSales === 0) return true;
    if (currentYearSales === 0) return true;
    if (previousYearSales === 0) return true;

    return false;
  };

  const getTooltipText = (cellData) => {
    if (!cellData) return "No data to display";

    const { currentYearSales, previousYearSales, percentage } = cellData;

    if (currentYearSales === 0 && previousYearSales === 0) return "No data to display";
    if (currentYearSales === 0) return "No current year data available";
    if (previousYearSales === 0) return "No previous year data available";

    return `Current: $${currentYearSales} | Previous: $${previousYearSales} | Change: ${percentage}%`;
  };

  return (
    <TableContainer>
      <Table sx={{ minWidth: 650 }}>
        <TableBody>
          <TableRow>
            <TableCell align="center" sx={styles?.topLeftCell}></TableCell>
            {salesReps?.map((rep) => (
              <TableCell key={rep?.id} align="center" sx={styles?.headerCell}>
                {getFirstName(rep?.name)}
              </TableCell>
            ))}
          </TableRow>
          {rows?.map((month) => (
            <TableRow key={month}>
              <TableCell component="th" scope="month" align="right" sx={styles?.rowLabelCell(view)}>
                {month}
              </TableCell>
              {salesReps?.map((rep) => {
                const cellData = transformedData[rep?.id]?.[month];
                const isEmptyCell = shouldShowEmptyCell(cellData);

                if (!cellData || isEmptyCell) {
                  return (
                    <Tooltip
                      key={`${rep?.id}-${month}`}
                      title={getTooltipText(cellData)}
                      arrow
                      componentsProps={styles?.tooltip}
                    >
                      <TableCell
                        align="center"
                        sx={styles?.emptyCell}
                        onClick={() => onCellClick(rep?.id, month, cellData?.percentage)}
                      >
                        -
                      </TableCell>
                    </Tooltip>
                  );
                }
                const color = getCellColor(cellData?.percentage);

                return (
                  <Tooltip
                    key={`${rep?.id}-${month}`}
                    title={getTooltipText(cellData)}
                    arrow
                    componentsProps={styles?.tooltip}
                  >
                    <TableCell
                      align="center"
                      onClick={() => onCellClick(rep?.id, month, cellData?.percentage)}
                      sx={styles?.filledCell(color)}
                    >
                      {cellData?.percentage >= 0 ? (
                        <ArrowDropUpIcon fontSize="medium" sx={{ verticalAlign: "middle" }} />
                      ) : (
                        <ArrowDropDownIcon fontSize="medium" sx={{ verticalAlign: "middle" }} />
                      )}
                      {Math.abs(cellData?.percentage)}%
                    </TableCell>
                  </Tooltip>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
