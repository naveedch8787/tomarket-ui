export const AccountType = {
  ADMIN: "admin",
  BRAND: "brand",
  DISTRIBUTOR: "distributor",
  IMPORTER: "importer",
};

export const SourceType = {
  QUICKBOOKS: "quickbooks",
  FAIRE: "faire",
  MANUAL: "manual",
  PUBLIC_API: "public-api",
};

export const ActivityType = {
  // for brand
  NewBuyer: "new_buyer",
  NewDistributor: "new_distributor",
  DailyOrderSync: "daily_order_sync",
  WeeklyOrderSync: "weekly_order_sync",
  ProductPurchase: "product_purchase",
  // for distributor
  OrderPurchase: "order_placed",
  FallOffs: "fall_offs",
  FallOff: "falloff",
  Spike: "spike",
  NewCustomers: "new_customers_added",
  // for both
  // CustomerMention: "customer_mention",
};

export const SourceOptions = [
  { id: SourceType.QUICKBOOKS, label: "Quickbooks" },
  { id: SourceType.FAIRE, label: "Faire" },
  { id: SourceType.MANUAL, label: "Manual" },
  { id: SourceType.PUBLIC_API, label: "PublicAPI" },
];

export const ExternalOrderHeaders = [
  "Order Id",
  "Order Date",
  "Product Name",
  "SKU",
  "Description",
  "Unit Price",
  "Quantity",
  "Buyer Name",
  "City",
  "Country",
  "Country Code",
  "Country Sub Division Code",
  "Line 1",
  "Line 2",
  "Postal Code",
  "State",
];

export const PerBuyerCost = 1;

export const UnassociatedProductsSourceOptions = [
  { id: 1, name: "Quickbooks" },
  { id: 2, name: "Public API" },
];

export const CustomersAgingSourceOptions = [
  { id: 1, name: "0-7" },
  { id: 2, name: "8-14" },
  { id: 3, name: "15-30" },
  { id: 4, name: "31-168" },
  { id: 5, name: ">168" },
];

export const UnassociatedProductsSource = {
  Quickbooks: "Quickbooks",
  PublicAPI: "Public API",
};

export const Pagination = {
  DefaultPage: 1,
  DefaultLimit: 50,
};

export const entriesPerPageOptions = [30, 50, 100];

export const Trend = {
  Spike: "spike",
  Fall: "fall",
};

export const customerIconDescription = {
  0: "This new customer has fewer than 5 orders",
  1: "This new customer has 6-19 orders",
  2: "This new customer has 20+ orders",
};

export const ALL_DISTRIBUTORS = { id: "", name: "All", showPrice: false };

export const PLATFORM_BASE_URL = {
  Website: "",
  Facebook: "https://facebook.com/",
  Instagram: "https://instagram.com/",
  LinkedIn: "https://linkedin.com/in/",
  X: "https://x.com/",
};
