import { useScrollView } from "hooks";
import { createContext, useContext, useState } from "react";

const ProductSelectionContext = createContext();
export const useProductSelection = () => useContext(ProductSelectionContext);

export function ProductSelectionProvider({ children }) {
  const [selectedProductId, setSelectedProductId] = useState(null);

  const { ref: topRef, scrollIntoView } = useScrollView();

  const scrollToTop = () => scrollIntoView({ block: "start" });

  return (
    <ProductSelectionContext.Provider
      value={{ selectedProductId, setSelectedProductId, topRef, scrollToTop }}
    >
      {children}
    </ProductSelectionContext.Provider>
  );
}
