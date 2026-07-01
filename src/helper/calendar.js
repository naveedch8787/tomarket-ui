export const getYears = () => {
  const startYear = 2021;
  const currentYear = new Date().getFullYear();
  return Array.from({ length: currentYear - startYear + 1 }, (_, i) => {
    const year = currentYear - i;
    return { id: year, name: year.toString() };
  });
};

export const Months = [
  { id: 1, name: "January" },
  { id: 2, name: "February" },
  { id: 3, name: "March" },
  { id: 4, name: "April" },
  { id: 5, name: "May" },
  { id: 6, name: "June" },
  { id: 7, name: "July" },
  { id: 8, name: "August" },
  { id: 9, name: "September" },
  { id: 10, name: "October" },
  { id: 11, name: "November" },
  { id: 12, name: "December" },
];

export const getCurrentMonthYear = () => {
  const now = new Date();
  const month = String(now.getMonth()).padStart(2, "0");
  const year = now.getFullYear();
  return `${year}-${month}`;
};

export const getMonthLabels = (dateStr) => {
  if (!dateStr) {
    dateStr = getCurrentMonthYear();
  }
  const [year, month] = dateStr.split("-").map(Number);

  const currentDate = new Date(year, month - 1);
  const prevOneDate = new Date(year, month - 2);
  const prevTwoDate = new Date(year, month - 3);

  const options = { month: "short", year: "numeric" };
  const currentMonthName = currentDate.toLocaleDateString("en-US", options);
  const prevOneMonthName = prevOneDate.toLocaleDateString("en-US", options);
  const prevTwoMonthName = prevTwoDate.toLocaleDateString("en-US", options);

  return {
    current: currentMonthName,
    previousTwo: [prevTwoMonthName, prevOneMonthName].join(" - "),
  };
};
