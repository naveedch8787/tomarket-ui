import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import App from "App";
import { MaterialUIControllerProvider } from "context";
import { UserProvider } from "context/userContext";

import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import "react-datepicker/dist/react-datepicker.css";
import { LoaderProvider } from "context/loaderContext";
import { ProductSelectionProvider } from "context/useProductSelection";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <BrowserRouter>
    <MaterialUIControllerProvider>
      <UserProvider>
        <LoaderProvider>
          <ProductSelectionProvider>
            <ToastContainer />
            <App />
          </ProductSelectionProvider>
        </LoaderProvider>
      </UserProvider>
    </MaterialUIControllerProvider>
  </BrowserRouter>
);
