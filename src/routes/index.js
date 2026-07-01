import { Suspense, lazy } from "react";
import Icon from "@mui/material/Icon";

import SignIn from "layouts/authentication/sign-in";
import SignUp from "layouts/authentication/sign-up";
import PrivacyPolicy from "layouts/PrivacyPolicy";
import ProductForm from "layouts/products/ProductForm";
import ContentOrganizationFiles from "layouts/contentOrganization/components/ContentOrganizationFiles";
import ForgotPassword from "layouts/authentication/forgot-password";
import VerifyOTP from "layouts/authentication/verify-otp";
import ResetPassword from "layouts/authentication/reset-password";
import TermsAndConditions from "layouts/authentication/terms-and-conditions";
import PaymentAgreement from "layouts/authentication/payment-agreement";
import Exports from "layouts/brand-exports";

// const Users = lazy(() => import("layouts/users"));
const Buyers = lazy(() => import("layouts/buyers"));
const Plugins = lazy(() => import("layouts/plugins"));
const Profile = lazy(() => import("layouts/profile"));
const Settings = lazy(() => import("layouts/settings"));
const SalesRepSettings = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/settings")
);
const SalesRep = lazy(() => import("layouts/distributor-dashboard/layout/sales-rep"));
const Products = lazy(() => import("layouts/products"));
// const Payments = lazy(() => import("layouts/payments"));
const Dashboard = lazy(() => import("layouts/dashboard"));
const BrandDetail = lazy(() => import("layouts/brandDetail"));
//const PaymentDetails = lazy(() => import("layouts/payments/components/paymentDetails"));
const ContentOrganization = lazy(() => import("layouts/contentOrganization"));
const DistributorDashboard = lazy(() => import("layouts/distributor-dashboard"));
const DistributorBackOrders = lazy(() =>
  import("layouts/distributor-dashboard/layout/back-orders")
);
const DistributorSpikesAndFallOffs = lazy(() =>
  import("layouts/distributor-dashboard/layout/spikes-and-fall-offs")
);
const SalesRepSpikesAndFallOffs = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/spikes-and-fall-offs")
);
const DistributorBrandDetails = lazy(() =>
  import("layouts/distributor-dashboard/layout/brandDetail")
);
const DistributorSettings = lazy(() => import("layouts/distributor-dashboard/layout/settings"));
const DistributorSalesRepDashboard = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/index")
);
const SalesRepCustomers = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/customers")
);
const SalesRepProducts = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/products")
);
const SalesRepBackOrders = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/back-orders")
);
const SalesRepBrandDetailsPage = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/brandDetails")
);

const Distributors = lazy(() => import("layouts/distributor"));
const DistributorProducts = lazy(() => import("layouts/distributor-dashboard/layout/products"));
// const Invoices = lazy(() => import("layouts/invoices"));
// const Brands = lazy(() => import("layouts/brands"));
const Sales = lazy(() => import("layouts/sales"));
const EditBuyer = lazy(() => import("layouts/buyers/editBuyer"));
const AddBuyer = lazy(() => import("layouts/buyers/addBuyer"));
const UploadBuyers = lazy(() => import("layouts/superAdmin/uploadBuyer"));
const UploadAging = lazy(() => import("layouts/superAdmin/uploadAging"));
const SaleDetail = lazy(() => import("layouts/sales/saleDetails"));
const SuperAdminDashboard = lazy(() => import("layouts/superAdmin/dashboard"));
const SuperAdminBrands = lazy(() => import("layouts/superAdmin/brands"));
const SuperAdminDistributors = lazy(() => import("layouts/superAdmin/distributors"));
const SuperAdminProducts = lazy(() => import("layouts/superAdmin/products"));
const SuperAdminSettings = lazy(() => import("layouts/superAdmin/settings"));
const SuperAdminConnections = lazy(() => import("layouts/superAdmin/connections"));
const UploadProducts = lazy(() => import("layouts/superAdmin/uploadProduct"));
const UploadExternalOrders = lazy(() => import("layouts/superAdmin/uploadExternalOrders"));
const UploadSalesRep = lazy(() => import("layouts/superAdmin/uploadSalesRep"));
const AddUser = lazy(() => import("layouts/superAdmin/addUser"));
const UploadSales = lazy(() => import("layouts/sales/uploadSales"));
const UploadBackOrders = lazy(() => import("layouts/superAdmin/uploadBackOrders"));
const BrandDetails = lazy(() => import("layouts/superAdmin/brands/brandDetails"));
const DistributorDetails = lazy(() => import("layouts/superAdmin/distributors/distributorDetails"));
// const InvoiceDetails = lazy(() => import("layouts/invoices/invoiceDetails"));
const ProductSaleDetails = lazy(() => import("layouts/sales/product-sales-details"));
const ProductDetails = lazy(() => import("layouts/products/productDetails"));
const UnassociatedProducts = lazy(() => import("layouts/superAdmin/unassociateProducts"));
const AdminInvoices = lazy(() => import("layouts/superAdmin/invoices"));
const ExternalOrders = lazy(() => import("layouts/external-orders"));
const SuperAdminImporters = lazy(() => import("layouts/superAdmin/importers/index"));
const ImporterDashboard = lazy(() => import("layouts/importer-dashboard/index"));
const ImporterDetails = lazy(() => import("layouts/superAdmin/importers/importerDetails/index"));
const Connection = lazy(() => import("layouts/distributor-dashboard/layout/connection"));
const SalesRepDetail = lazy(() => import("layouts/distributor-dashboard/layout/salesRepDetail"));
const DistributorCutomers = lazy(() =>
  import("layouts/distributor-dashboard/layout/customers/index")
);
const CustomerDetailsPage = lazy(() =>
  import("layouts/distributor-dashboard/layout/customerDetails/index")
);
const SalesRepCustomerDetailsPage = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/customerDetails")
);
const DistributorBrands = lazy(() => import("layouts/distributor-dashboard/layout/Brands"));
const SalesRepExternalOrders = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/external-orders")
);
const SalesRepProductDetails = lazy(() =>
  import("layouts/distributor-sales-rep-dashboard/layout/productDetails")
);
const DistributorProductsDetailsPage = lazy(() =>
  import("layouts/distributor-dashboard/layout/productDetails")
);

const SuspendedComponent = (Component) => {
  const WrappedComponent = (props) => (
    <Suspense fallback={<div>Loading...</div>}>
      <Component {...props} />
    </Suspense>
  );

  WrappedComponent.displayName = `Suspended(${
    Component.displayName || Component.name || "Component"
  })`;

  return <WrappedComponent />;
};

export const brandRoutes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: SuspendedComponent(Dashboard),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Products",
    key: "products",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/products",
    component: SuspendedComponent(Products),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Edit Product",
    key: "edit-Product",
    route: "/products/:id",
    component: SuspendedComponent(ProductDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Content Organization",
    key: "content-organization",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/content-organization",
    component: SuspendedComponent(ContentOrganization),
    isPrivate: true,
    isNavbar: true,
    disabled: true,
  },
  {
    name: "Logo",
    key: "logo",
    route: "/content-organization/logo",
    component: SuspendedComponent(ContentOrganizationFiles),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Product Picture",
    key: "product-picture",
    route: "/content-organization/product-picture",
    component: SuspendedComponent(ContentOrganizationFiles),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Other",
    key: "other",
    route: "/content-organization/other",
    component: SuspendedComponent(ContentOrganizationFiles),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Customers",
    key: "customers",
    icon: <Icon fontSize="small">store</Icon>,
    route: "/customers",
    component: SuspendedComponent(Buyers),
    isPrivate: true,
    isNavbar: true,
    disabled: false,
  },
  {
    type: "collapse",
    name: "Distributors",
    key: "distributors",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/distributors",
    component: SuspendedComponent(Distributors),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Historical Orders",
    key: "historical-orders",
    icon: <Icon fontSize="small">money</Icon>,
    route: "/historical-orders",
    component: SuspendedComponent(Sales),
    isPrivate: true,
    isNavbar: true,
  },
  // {
  //   type: "collapse",
  //   name: "Invoices",
  //   key: "invoices",
  //   icon: <Icon fontSize="small">receipt</Icon>,
  //   route: "/invoices",
  //   component: SuspendedComponent(BrandInvoices),
  //   isPrivate: true,
  //   isNavbar: true,
  //   disabled: false,
  // },
  {
    type: "collapse",
    name: "Exports",
    key: "exports",
    icon: <Icon fontSize="small">receipt</Icon>,
    route: "/exports",
    component: SuspendedComponent(Exports),
    isPrivate: true,
    isNavbar: true,
    disabled: false,
  },
  {
    name: "Historical Order Detail",
    key: "historical-order-detail",
    icon: <Icon fontSize="small">money</Icon>,
    route: "/historical-orders/:productId",
    component: SuspendedComponent(ProductSaleDetails),
    isPrivate: true,
    isNavbar: true,
  },
  // {
  //   name: "Orders Detail",
  //   key: "order-detail",
  //   icon: <Icon fontSize="small">money</Icon>,
  //   route: "/orders/:id",
  //   component: SuspendedComponent(SaleDetail),
  //   isPrivate: true,
  //   isNavbar: true,
  // },
  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <Icon fontSize="small">settings</Icon>,
    route: "/settings",
    component: SuspendedComponent(Settings),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Sign In",
    key: "sign-in",
    icon: <Icon fontSize="small">login</Icon>,
    route: "/authentication/sign-in",
    component: <SignIn />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Forgot Password",
    key: "forgot-password",
    route: "/forgot-password",
    component: <ForgotPassword />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Verify Otp",
    key: "verify-otp",
    route: "/verify-otp",
    component: <VerifyOTP />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Reset Password",
    key: "reset-password",
    route: "/reset-password",
    component: <ResetPassword />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Privacy Policy",
    key: "privacyPolicy",
    route: "/privacy-policy",
    component: <PrivacyPolicy />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Terms and Conditions",
    key: "terms-and-conditions",
    route: "/terms-and-conditions",
    component: <TermsAndConditions />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Payment Agreement",
    key: "payment-agreement",
    route: "/payment-agreement",
    component: <PaymentAgreement />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Sign Up",
    key: "sign-up",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/authentication/sign-up",
    component: <SignUp />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Edit Product",
    key: "edit-product",
    route: "/product/:id",
    component: SuspendedComponent(ProductForm),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Edit Buyer",
    key: "edit-buyer",
    route: "/customers/:id",
    component: SuspendedComponent(EditBuyer),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Add Buyer",
    key: "add-Buyer",
    route: "/buyer/add",
    component: SuspendedComponent(AddBuyer),
    isPrivate: "true",
    isNavbar: "true",
  },
  {
    name: "Add Product",
    key: "add-Product",
    route: "/product/add",
    component: SuspendedComponent(ProductForm),
    isPrivate: "true",
    isNavbar: "true",
  },
  {
    name: "Profile",
    key: "Profile",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/profile",
    component: SuspendedComponent(Profile),
    isPrivate: true,
    isNavbar: true,
  },
];

export const distributorRoutes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: SuspendedComponent(DistributorDashboard),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Connection",
    key: "connection",
    icon: <Icon fontSize="small">link</Icon>,
    route: "/connection",
    component: SuspendedComponent(Connection),
    isPrivate: true,
    isNavbar: true,
    disabled: true,
  },
  {
    type: "collapse",
    name: "Brands",
    key: "brands",
    icon: <Icon fontSize="small">groups</Icon>,
    route: "/brands",
    component: SuspendedComponent(DistributorBrands),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Brand Details",
    key: "distributor-brands-details",
    route: "/brands/:id",
    component: SuspendedComponent(DistributorBrandDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Brands Details",
    key: "Brands-Details",
    route: "/brand-detail/:id",
    component: SuspendedComponent(BrandDetail),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Customers",
    key: "customers",
    icon: <Icon fontSize="small">store</Icon>,
    route: "/customers",
    component: SuspendedComponent(DistributorCutomers),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Edit Customer",
    key: "edit-buyer",
    route: "/customers/:id",
    component: SuspendedComponent(CustomerDetailsPage),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Sales",
    key: "sales",
    icon: <Icon fontSize="small">attach_money</Icon>,
    route: "/sales",
    component: SuspendedComponent(Sales),
    isPrivate: true,
    isNavbar: true,
    disabled: true,
  },
  {
    type: "collapse",
    name: "Sales Rep",
    key: "sales-rep",
    icon: <Icon fontSize="small">person</Icon>,
    route: "/sales-rep",
    component: SuspendedComponent(SalesRep),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Sales Rep Detail",
    key: "sales-rep-detail",
    icon: <Icon fontSize="small">attach_money</Icon>,
    route: "/sales-rep/:id",
    component: SuspendedComponent(SalesRepDetail),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Plugins",
    key: "plugins",
    icon: <Icon fontSize="small">shopify</Icon>,
    route: "/plugins",
    component: SuspendedComponent(Plugins),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Sign In",
    key: "sign-in",
    icon: <Icon fontSize="small">login</Icon>,
    route: "/authentication/sign-in",
    component: <SignIn />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Sign Up",
    key: "sign-up",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/authentication/sign-up",
    component: <SignUp />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Orders",
    key: "orders",
    icon: <Icon fontSize="small">receipt</Icon>,
    route: "/orders",
    component: SuspendedComponent(ExternalOrders),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Spikes & Fall-Offs",
    key: "spikes-and-fall-offs",
    icon: <Icon fontSize="small">receipt</Icon>,
    route: "/spikes-and-fall-offs",
    component: SuspendedComponent(DistributorSpikesAndFallOffs),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Products",
    key: "products",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/products",
    component: SuspendedComponent(DistributorProducts),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Product details",
    key: "Product-details",
    route: "/products/:id",
    component: SuspendedComponent(DistributorProductsDetailsPage),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Back Orders",
    key: "back-orders",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/back-orders",
    component: SuspendedComponent(DistributorBackOrders),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <Icon fontSize="small">settings</Icon>,
    route: "/settings",
    component: SuspendedComponent(DistributorSettings),
    isPrivate: true,
    isNavbar: true,
  },
];

export const distributorSalesRepRoutes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: SuspendedComponent(DistributorSalesRepDashboard),
    isPrivate: true,
    isNavbar: true,
  },
  // {
  //   type: "collapse",
  //   name: "Brands",
  //   key: "brands",
  //   icon: <Icon fontSize="small">groups</Icon>,
  //   route: "/brands",
  //   component: SuspendedComponent(SalesRepBrands),
  //   isPrivate: true,
  //   isNavbar: true,
  // },
  // {
  //   name: "Brands Details",
  //   key: "Brands-Details",
  //   route: "/brand-detail/:id",
  //   component: SuspendedComponent(SalesRepBrandDetailsPage),
  //   isPrivate: true,
  //   isNavbar: true,
  // },
  {
    type: "collapse",
    name: "Products",
    key: "products",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/products",
    component: SuspendedComponent(SalesRepProducts),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Product details",
    key: "Product-details",
    route: "/products/:id",
    component: SuspendedComponent(SalesRepProductDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Back Orders",
    key: "back-orders",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/back-orders",
    component: SuspendedComponent(SalesRepBackOrders),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Customers",
    key: "customers",
    icon: <Icon fontSize="small">store</Icon>,
    route: "/customers",
    component: SuspendedComponent(SalesRepCustomers),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Edit Buyer",
    key: "edit-buyer",
    route: "/customers/:id",
    component: SuspendedComponent(SalesRepCustomerDetailsPage),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Orders",
    key: "orders",
    icon: <Icon fontSize="small">receipt</Icon>,
    route: "/orders",
    component: SuspendedComponent(SalesRepExternalOrders),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Spikes & Fall-Offs",
    key: "spikes-and-fall-offs",
    icon: <Icon fontSize="small">receipt</Icon>,
    route: "/spikes-and-fall-offs",
    component: SuspendedComponent(SalesRepSpikesAndFallOffs),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Sign In",
    key: "sign-in",
    icon: <Icon fontSize="small">login</Icon>,
    route: "/authentication/sign-in",
    component: <SignIn />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Sign Up",
    key: "sign-up",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/authentication/sign-up",
    component: <SignUp />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <Icon fontSize="small">settings</Icon>,
    route: "/settings",
    component: SuspendedComponent(SalesRepSettings),
    isPrivate: true,
    isNavbar: true,
  },
];

export const importerRoutes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/dashboard",
    component: SuspendedComponent(ImporterDashboard),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Sign In",
    key: "sign-in",
    icon: <Icon fontSize="small">login</Icon>,
    route: "/authentication/sign-in",
    component: <SignIn />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Sign Up",
    key: "sign-up",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/authentication/sign-up",
    component: <SignUp />,
    isPrivate: false,
    isNavbar: false,
  },
];

export const superAdminRoutes = [
  {
    type: "collapse",
    name: "Admin Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">table</Icon>,
    route: "/dashboard",
    component: SuspendedComponent(SuperAdminDashboard),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Distributors",
    key: "distributors",
    icon: <Icon fontSize="small">people</Icon>,
    route: "/distributors",
    component: SuspendedComponent(SuperAdminDistributors),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Distributor Details",
    key: "admin-distributor-details",
    route: "/distributors/:id",
    component: SuspendedComponent(DistributorDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Brands",
    key: "brands",
    icon: <Icon fontSize="small">groups</Icon>,
    route: "/brands",
    component: SuspendedComponent(SuperAdminBrands),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Importers",
    key: "importers",
    icon: <Icon fontSize="small">groups</Icon>,
    route: "/importers",
    component: SuspendedComponent(SuperAdminImporters),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Importer Details",
    key: "admin-importer-details",
    route: "/importers/:id",
    component: SuspendedComponent(ImporterDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Brands Details",
    key: "admin-brands-details",
    route: "/brands/:id",
    component: SuspendedComponent(BrandDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Customers",
    key: "customers",
    icon: <Icon fontSize="small">store</Icon>,
    route: "/customers",
    component: SuspendedComponent(Buyers),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Products",
    key: "products",
    icon: <Icon fontSize="small">storefront</Icon>,
    route: "/products",
    component: SuspendedComponent(SuperAdminProducts),
    isPrivate: true,
    isNavbar: true,
  },
  {
    name: "Edit Product",
    key: "edit-Product",
    route: "/products/:id",
    component: SuspendedComponent(ProductDetails),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <Icon fontSize="small">settings</Icon>,
    route: "/settings",
    component: SuspendedComponent(SuperAdminSettings),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Connections",
    key: "connections",
    icon: <Icon fontSize="small">link</Icon>,
    route: "/connections",
    component: SuspendedComponent(SuperAdminConnections),
    isPrivate: true,
    isNavbar: true,
    disabled: true,
  },
  {
    type: "collapse",
    name: "Unassociated Products",
    key: "unassociated-products",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/unassociated-products",
    component: SuspendedComponent(UnassociatedProducts),
    isPrivate: true,
    isNavbar: true,
  },
  // {
  //   type: "collapse",
  //   name: "Invoices",
  //   key: "invoices",
  //   icon: <Icon fontSize="small">assignment</Icon>,
  //   route: "/invoices",
  //   component: SuspendedComponent(AdminInvoices),
  //   isPrivate: true,
  //   isNavbar: true,
  // },
  {
    type: "collapse",
    name: "Upload Customers",
    key: "upload-buyers",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-buyers",
    component: SuspendedComponent(UploadBuyers),
    isPrivate: true,
    isNavbar: true,
    disabled: true,
  },
  {
    type: "collapse",
    name: "Upload Products",
    key: "upload-product",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-product",
    component: SuspendedComponent(UploadProducts),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Upload Aging",
    key: "upload-aging",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-aging",
    component: SuspendedComponent(UploadAging),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Upload Sales",
    key: "upload-sale",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-sale",
    component: SuspendedComponent(UploadSales),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Upload Sales Rep",
    key: "upload-sales-rep",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-sales-rep",
    component: SuspendedComponent(UploadSalesRep),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Upload Orders",
    key: "upload-orders",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-orders",
    component: SuspendedComponent(UploadExternalOrders),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Upload Back Orders",
    key: "upload-back-orders",
    icon: <Icon fontSize="small">upload</Icon>,
    route: "/upload-back-orders",
    component: SuspendedComponent(UploadBackOrders),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Admin Users",
    key: "add-user",
    icon: <Icon fontSize="small">person</Icon>,
    route: "/add-user",
    component: SuspendedComponent(AddUser),
    isPrivate: true,
    isNavbar: true,
  },
  {
    type: "collapse",
    name: "Sign In",
    key: "sign-in",
    icon: <Icon fontSize="small">login</Icon>,
    route: "/authentication/sign-in",
    component: <SignIn />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    type: "collapse",
    name: "Sign Up",
    key: "sign-up",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/authentication/sign-up",
    component: <SignUp />,
    isPrivate: false,
    isNavbar: false,
  },
  {
    name: "Edit Buyer",
    key: "edit-buyer",
    route: "/customers/:id",
    component: SuspendedComponent(EditBuyer),
    isPrivate: true,
    isNavbar: true,
  },
];
