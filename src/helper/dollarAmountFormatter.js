export const formatDollarAmount = (amount, withSymbol = true, fraction = 2) => {
  const num = Number(amount);

  if (isNaN(num)) {
    return withSymbol ? "$0.00" : "0.00";
  }

  const formatter = new Intl.NumberFormat("en-US", {
    style: withSymbol ? "currency" : "decimal",
    currency: withSymbol ? "USD" : undefined,
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  });

  return formatter.format(num);
};
