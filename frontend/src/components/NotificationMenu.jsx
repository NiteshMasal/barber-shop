import React, { useState, useRef, useEffect } from "react";
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Typography,
  Box,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button,
  Stack,
} from "@mui/material";
import {
  Notifications,
  NotificationsNone,
  CheckCircle,
  Schedule,
  Cancel,
  Close,
} from "@mui/icons-material";

const NotificationMenu = ({ notifications = [], badgeCount = 0, onMarkAsRead }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "confirmed":
      case "completed":
        return <CheckCircle color="success" />;
      case "pending":
        return <Schedule color="warning" />;
      case "cancelled":
        return <Cancel color="error" />;
      default:
        return <NotificationsNone />;
    }
  };

  const getNotificationMessage = (notification) => {
    if (notification.type === "appointment") {
      switch (notification.status) {
        case "confirmed":
          return `Your appointment with ${notification.barberName || "barber"} has been confirmed`;
        case "completed":
          return `Your appointment with ${notification.barberName || "barber"} has been completed`;
        case "cancelled":
          return `Your appointment with ${notification.barberName || "barber"} has been cancelled`;
        case "pending":
          return `New appointment request from ${notification.customerName || "customer"}`;
        default:
          return notification.message || "You have a new notification";
      }
    }
    return notification.message || "You have a new notification";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <IconButton onClick={handleClick} sx={{ color: "text.primary" }}>
        <Badge badgeContent={badgeCount} color="error">
          <Notifications />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: {
            mt: 1.5,
            minWidth: 320,
            maxWidth: 400,
            maxHeight: 500,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          },
        }}
      >
        <Box sx={{ p: 2, pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Notifications
            </Typography>
            {badgeCount > 0 && (
              <Button
                size="small"
                onClick={() => {
                  if (onMarkAsRead) {
                    onMarkAsRead();
                  }
                  handleClose();
                }}
              >
                Mark all as read
              </Button>
            )}
          </Stack>
        </Box>
        <Divider />
        <Box sx={{ maxHeight: 400, overflow: "auto" }}>
          {notifications.length > 0 ? (
            <List sx={{ p: 0 }}>
              {notifications.map((notification, index) => (
                <React.Fragment key={notification.id || index}>
                  <ListItem
                    sx={{
                      py: 1.5,
                      px: 2,
                      "&:hover": {
                        bgcolor: "action.hover",
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      {getNotificationIcon(notification.status || notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {getNotificationMessage(notification)}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(notification.createdAt || notification.date)}
                        </Typography>
                      }
                    />
                  </ListItem>
                  {index < notifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          ) : (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <NotificationsNone sx={{ fontSize: 48, color: "text.secondary", mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                No notifications
              </Typography>
            </Box>
          )}
        </Box>
      </Menu>
    </>
  );
};

export default NotificationMenu;
