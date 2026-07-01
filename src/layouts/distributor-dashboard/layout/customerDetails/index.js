import CustomerProfile from "layouts/distributor-dashboard/components/customerProfile";
import CustomerOrderHistory from "layouts/distributor-dashboard/components/customerOrderHistory";
import CustomerNotes from "layouts/distributor-dashboard/components/customerNotes";
import CustomerSpiderChartCard from "layouts/distributor-dashboard/components/customerSpiderChartCard";
import CustomerSpikesAndFalloffs from "layouts/distributor-dashboard/components/customerSpikesAndFallOffs";
import FalloffSpikeLineChart from "layouts/distributor-dashboard/components/FalloffSpikeLineChart";

const CustomerDetailsPage = () => {
  return (
    <>
      <CustomerProfile />
      <FalloffSpikeLineChart mode="weekly" />
      <FalloffSpikeLineChart mode="monthly" />
      <CustomerOrderHistory />
      <CustomerSpikesAndFalloffs />
      <CustomerNotes />
      <CustomerSpiderChartCard />
    </>
  );
};

export default CustomerDetailsPage;
