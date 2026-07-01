import React, { createContext, useContext, useState } from "react";
import Loader from "components/Loader";

const LoaderContext = createContext();

export const LoaderProvider = ({ children }) => {
  const [activeRequests, setActiveRequests] = useState(0);

  const showLoader = (state) => {
    if (state === true) {
      setActiveRequests((prev) => prev + 1);
    } else if (state === false) {
      setActiveRequests((prev) => Math.max(0, prev - 1));
    }
  };

  const loading = activeRequests > 0;

  return (
    <LoaderContext.Provider value={{ loading, showLoader }}>
      {children}
      {loading && <Loader />}
    </LoaderContext.Provider>
  );
};

export const useLoader = () => useContext(LoaderContext);
