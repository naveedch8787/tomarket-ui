import ProductProfile from "layouts/distributor-dashboard/components/productProfile";
import ProductsSpikesAndFalloffs from "layouts/distributor-dashboard/components/productSpikesAndFallOffs";
import DistributorProductBackOrders from "layouts/distributor-dashboard/components/productBackOrders";
import ProductOrderHistory from "layouts/distributor-dashboard/components/productOrderHistory";
import ProductSalesReps from "layouts/distributor-dashboard/components/productSalesRep";

const DistributorProductsDetailsPage = () => {
  return (
    <>
      <ProductProfile />
      <ProductOrderHistory />
      <ProductSalesReps />
      <ProductsSpikesAndFalloffs />
      <DistributorProductBackOrders />
    </>
  );
};

export default DistributorProductsDetailsPage;
