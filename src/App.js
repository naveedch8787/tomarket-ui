import { useState, useEffect, useMemo } from "react";
import ReactGA from "react-ga4";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import Sidenav from "muiComponents/Sidenav";
import DashboardLayout from "muiComponents/LayoutContainers/DashboardLayout";
import DashboardNavbar from "muiComponents/Navbars/DashboardNavbar";

import { setNavigate } from "./axios/navigate";
import {
  brandRoutes,
  distributorRoutes,
  superAdminRoutes,
  importerRoutes,
  distributorSalesRepRoutes,
} from "routes";
import { useMaterialUIController, setMiniSidenav } from "context";
import { useUser } from "context/userContext";
import PrivateRoute from "routes/privateRoutes";
import { isTrialEnded, UserRole } from "helper";

import theme from "assets/theme";
import { logoCt as brandWhite, logoCtDark as brandDark } from "assets/assets";
import { AccountType } from "helper";

export default function App() {
  const [controller, dispatch] = useMaterialUIController();
  const {
    miniSidenav,
    direction,
    layout,
    sidenavColor,
    transparentSidenav,
    whiteSidenav,
    darkMode,
  } = controller;
  const [onMouseEnter, setOnMouseEnter] = useState(false);
  const [trialEnded, setTrialEnded] = useState(false);
  const location = useLocation();
  const { pathname } = location;
  const { user } = useUser();

  const isSuperAdmin = user?.user?.isSuperAdmin ?? false;
  const role = user?.user?.role;
  const accountType = user?.user?.account?.accountType ?? "";
  const trialStartDate = user?.user?.account?.trialStartDate ?? "";
  const subscription = user?.user?.account?.subscription ?? "free";
  const isImpersonating = user?.user?.isImpersonating;

  const navigate = useNavigate();
  setNavigate(navigate);

  useEffect(() => {
    if (accountType === AccountType.BRAND && trialStartDate) {
      const trialEnded = isTrialEnded(trialStartDate);
      setTrialEnded(trialEnded);
    }
  }, [accountType, trialStartDate]);

  useEffect(() => {
    ReactGA.initialize(process.env.REACT_APP_GOOGLE_ANALYTICS_ID || "");
  }, []);

  useEffect(() => {
    ReactGA.send({ hitType: "pageview", page: location.pathname + location.search });
  }, [location]);

  const handleOnMouseEnter = () => {
    if (miniSidenav && !onMouseEnter) {
      setMiniSidenav(dispatch, false);
      setOnMouseEnter(true);
    }
  };

  const handleOnMouseLeave = () => {
    if (onMouseEnter) {
      setMiniSidenav(dispatch, true);
      setOnMouseEnter(false);
    }
  };

  useEffect(() => {
    document.body.setAttribute("dir", direction);
  }, [direction]);

  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
  }, [pathname]);

  // List of paths where Sidenav should be hidden
  const excludedPaths = ["/privacy-policy", "/authentication/sign-in", "/authentication/sign-up"];

  const routes = useMemo(() => {
    let baseRoutes;

    if (isSuperAdmin) {
      baseRoutes = superAdminRoutes;
    } else if (accountType === AccountType.DISTRIBUTOR) {
      baseRoutes = role === UserRole.SalesRep ? distributorSalesRepRoutes : distributorRoutes;
    } else if (accountType === AccountType.IMPORTER) {
      baseRoutes = importerRoutes;
    } else {
      baseRoutes = brandRoutes;
    }

    if (
      !isImpersonating &&
      trialEnded &&
      subscription === "free" &&
      accountType === AccountType.BRAND
    ) {
      return baseRoutes.map((route) => {
        if (route.route === "/dashboard" || route.route === "/settings") {
          return { ...route, disabled: false };
        }
        return { ...route, disabled: true };
      });
    }

    return baseRoutes;
  }, [isSuperAdmin, accountType, role, isImpersonating, trialEnded, subscription]);

  const shouldRenderSidenav =
    layout === "dashboard" && user.isAuthenticated && !excludedPaths.includes(pathname);

  const getRoutes = (allRoutes) =>
    allRoutes.map((route) => {
      if (route.children) {
        return getRoutes(route.children);
      }
      if (!route.route) return null;

      let RouteElement;

      if (route.isPrivate) {
        RouteElement = <PrivateRoute>{route.component}</PrivateRoute>;
      } else {
        RouteElement = route.component;
      }
      if (route.isNavbar) {
        return (
          <Route
            exact
            path={route.route}
            element={
              <DashboardLayout>
                <DashboardNavbar />
                {RouteElement}
              </DashboardLayout>
            }
            key={route.key}
          />
        );
      }

      return <Route exact path={route.route} element={RouteElement} key={route.key} />;
    });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {shouldRenderSidenav && (
        <Sidenav
          color={sidenavColor}
          brand={(transparentSidenav && !darkMode) || whiteSidenav ? brandDark : brandWhite}
          CompanyName="ToMarket"
          routes={routes}
          onMouseEnter={handleOnMouseEnter}
          onMouseLeave={handleOnMouseLeave}
        />
      )}
      <Routes>
        {getRoutes(routes)}
        <Route
          path="*"
          element={
            user.isAuthenticated ? (
              <Navigate to="/dashboard" />
            ) : (
              <Navigate to="/authentication/sign-in" />
            )
          }
        />
      </Routes>
    </ThemeProvider>
  );
}
