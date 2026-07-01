import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

const columnRedirects = {
  customerName: (rowData) =>
    rowData?.customerId ? `/customers/${rowData?.customerId}` : `/customers`,
  repName: (rowData) => (rowData?.salesRepId ? `/sales-rep/${rowData?.salesRepId}` : `/sales-rep`),
  salesRepName: (rowData) =>
    rowData?.salesRepId ? `/sales-rep/${rowData?.salesRepId}` : `/sales-rep`,
  mostOrderedProduct: (rowData) =>
    rowData?.productId ? `/products/${rowData?.productId}` : `/products`,
  mostSoldProduct: (rowData) =>
    rowData?.mostSoldProductId ? `/products/${rowData?.mostSoldProductId}` : `/products`,
  productName: (rowData) => (rowData?.productId ? `/products/${rowData?.productId}` : `/products`),
  sProductName: (rowData) => ({
    pathname: `/products/${rowData?.productId || ""}`,
    state: rowData?.brandId ? { brandId: rowData?.brandId } : null,
  }),
};

export default function useColumnClick() {
  const navigate = useNavigate();

  const handleColumnClick = useCallback(
    (columnId, rowData) => {
      const getRedirect = columnRedirects[columnId];
      if (!getRedirect) return;

      const redirect = getRedirect(rowData);
      if (redirect?.pathname) {
        navigate(redirect.pathname, { state: redirect.state });
      } else if (typeof redirect === "string") {
        navigate(redirect);
      }
    },
    [navigate]
  );

  return { handleColumnClick, columnRedirects };
}
