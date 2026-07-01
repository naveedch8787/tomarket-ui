import MDAlert from "components/MDAlert";
import MDBox from "components/MDBox";
import { ActivityType, AlertContent } from "helper";
import { useFunText } from "hooks/useFunText";

const getColor = (type) => {
  switch (type) {
    case ActivityType.NewBuyer:
      return "lilac";
    case ActivityType.NewDistributor:
    case ActivityType.NewCustomers:
      return "warning";
    case ActivityType.DailyOrderSync:
    case ActivityType.FallOffs:
    case ActivityType.FallOff:
      return "error";
    case ActivityType.WeeklyOrderSync:
      return "secondary";
    case ActivityType.ProductPurchase:
    case ActivityType.OrderPurchase:
    case ActivityType.Spike:
      return "success";
    case ActivityType.CustomerMention: {
      return "slate";
    }
    default:
      return "info";
  }
};

const NotificationAlerts = ({ isDrawer = false, data, handleAlertClick, handleDismiss }) => {
  const { getFunText } = useFunText();
  const notificationFunText = (type, message) => {
    if (
      ActivityType.NewBuyer === type ||
      ActivityType.NewDistributor === type ||
      ActivityType.CustomerMention === type
    ) {
      return getFunText("notifications.feed", {
        Message: message,
      });
    }

    return message;
  };
  return (
    <MDBox
      sx={{
        maxHeight: isDrawer ? "100%" : { xs: "300px", sm: "459px" },
        overflowY: "scroll",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        "&::-webkit-scrollbar": {
          display: "none",
        },
      }}
    >
      {data?.map((notification) => (
        <MDAlert
          color={getColor(notification?.type)}
          key={notification.id}
          dismissible
          onClick={() => handleAlertClick(notification)}
          onClose={(e) => {
            handleDismiss(e, notification);
          }}
          sx={{
            mb: 1,
            wordWrap: "break-word",
            whiteSpace: "normal",
            fontSize: { xs: "0.875rem", sm: "1rem" },
          }}
        >
          {AlertContent(
            notificationFunText(notification.type, notification.description),
            notification.createdAt
          )}
        </MDAlert>
      ))}
    </MDBox>
  );
};

export default NotificationAlerts;
