import BrandProfile from "layouts/distributor-dashboard/components/brandProfile";
import BrandCustomers from "layouts/distributor-dashboard/components/brandCustomers";
import BrandProducts from "layouts/distributor-dashboard/components/brandProducts";
import BrandBackOrders from "layouts/distributor-dashboard/components/brandBackOrders";
import BrandSalesRep from "layouts/distributor-dashboard/components/brandSalesRep";

const BrandDetailsPage = () => {
  return (
    <>
      <BrandProfile />
      <BrandCustomers />
      <BrandProducts />
      <BrandBackOrders />
      <BrandSalesRep />
    </>
  );
};

export default BrandDetailsPage;
