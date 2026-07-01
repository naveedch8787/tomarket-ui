import BrandProfile from "layouts/distributor-sales-rep-dashboard/components/brandProfile";
import BrandTopCustomers from "layouts/distributor-sales-rep-dashboard/components/brandTopCustomers";
import BrandSalesTrends from "layouts/distributor-sales-rep-dashboard/components/brandSalesTrends";

const SalesRepBrandDetailsPage = () => {
  return (
    <>
      <BrandProfile />
      <BrandTopCustomers />
      <BrandSalesTrends />
    </>
  );
};

export default SalesRepBrandDetailsPage;
