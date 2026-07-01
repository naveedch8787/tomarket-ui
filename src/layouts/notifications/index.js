import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import { ActivityFeedStatus } from "helper";
import NotificationAlerts from "./NotificationAlerts";
import apiClient from "api-client";
import { ACTIVITY_FEED } from "api-client/endpoints";
import { CircularProgress, Skeleton } from "@mui/material";

const Notifications = ({
  isDrawer = false,
  onCloseNotification = null,
  data = [],
  selectedDistributor = null,
}) => {
  const [notifications, setNotifications] = useState(data);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (data?.length) {
      return;
    }

    fetchActivityFeed();
  }, [selectedDistributor]);

  const fetchActivityFeed = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedDistributor && selectedDistributor !== "") {
        params.distributorId = selectedDistributor;
      }
      const { data } = await apiClient.get(ACTIVITY_FEED, params);
      setNotifications(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAlertClick = (notification) => {
    if (isDrawer) {
      onCloseNotification();
    }

    let path = "";

    switch (notification.type) {
      case "product_purchase":
        path = notification.redirectId
          ? `/historical-orders/${notification.redirectId}`
          : "/historical-orders";
        break;
      case "order_placed":
      case "new_buyer":
        path = notification.redirectId ? `/customers/${notification.redirectId}` : "/customers";
        break;
      case "new_distributor":
        path = "/distributors";
        break;
      case "falloff_spike":
      case "falloff":
      case "spike":
        path = "/spikes-and-fall-offs";
        break;
      // case "customer_mention":
      //   path = notification.redirectId ? `/customers/${notification.redirectId}` : "/customers";
      //   break;
      default:
        path = "/historical-orders";
    }

    navigate(path);
  };

  const handleDismiss = async (e, notification) => {
    if (e) {
      e.stopPropagation();
    }

    try {
      await apiClient.patch(`${ACTIVITY_FEED}/${notification.id}`, {
        status: ActivityFeedStatus.Removed,
      });

      fetchActivityFeed();
    } catch (error) {
      console.error(error?.response?.data?.message || "Failed to dismiss notification.");
    }
  };

  const renderContent = (
    <MDBox p={2}>
      {!isDrawer && (
        <MDTypography mb={2} variant="h5">
          Activity Feed
        </MDTypography>
      )}

      {loading ? (
        <MDBox
          sx={{
            height: 455,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {isDrawer ? (
            <CircularProgress color="success" />
          ) : (
            <Skeleton
              animation="wave"
              variant="rectangular"
              width="100%"
              height="100%"
              sx={{ mt: 2, borderRadius: 2 }}
            />
          )}
        </MDBox>
      ) : notifications.length > 0 ? (
        <NotificationAlerts
          data={notifications}
          handleAlertClick={handleAlertClick}
          handleDismiss={handleDismiss}
          isDrawer={isDrawer}
          onCloseNotification={onCloseNotification}
        />
      ) : (
        <MDBox
          sx={{
            height: 455,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            px: 2,
          }}
        >
          <MDTypography
            variant="subtitle2"
            sx={{
              whiteSpace: "normal",
              wordWrap: "break-word",
              width: "100%",
            }}
          >
            No activity available yet. Please check back later.
          </MDTypography>
        </MDBox>
      )}
    </MDBox>
  );

  return isDrawer ? renderContent : <Card>{renderContent}</Card>;
};

export default Notifications;
