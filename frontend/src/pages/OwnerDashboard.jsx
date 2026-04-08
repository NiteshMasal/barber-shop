import React, { useState, useEffect } from "react";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  TextField,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  useTheme,
  useMediaQuery,
  Tooltip,
} from "@mui/material";
import {
  BarChart,
  TrendingUp,
  CalendarToday,
  People,
  Assignment,
  Settings,
  Logout,
  Notifications,
  Menu as MenuIcon,
  Business,
} from "@mui/icons-material";
import { appointmentAPI, barberShopAPI, barberAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import WorkerManagement from "../components/owner/WorkerManagement";
import ServiceManagement from "../components/owner/ServiceManagement";
import AppointmentsView from "../components/owner/AppointmentsView";
import { Fade, Grow } from "@mui/material";
import NotificationMenu from "../components/NotificationMenu";

const drawerWidth = 80;

const OwnerDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shop, setShop] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeService, setActiveService] = useState("all");
  const [timeRange, setTimeRange] = useState("week");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalIncome: 0,
    canceledBookings: 0,
    completedBookings: 0,
    successRate: 0,
    avgBookingValue: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [shopForm, setShopForm] = useState({
    name: "",
    description: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    profileImage: "",
    bio: "",
  });
  const [settingsMessage, setSettingsMessage] = useState({
    type: "",
    text: "",
  });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    fetchOwnerData();
  }, [user]);

  useEffect(() => {
    if (shop) {
      setShopForm({
        name: shop.name || "",
        description: shop.description || "",
        phone: shop.phone || "",
        email: shop.email || "",
        address: shop.location?.address || "",
        city: shop.location?.city || "",
        state: shop.location?.state || "",
        pincode: shop.location?.pincode || "",
      });
    }
  }, [shop]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || "",
        phone: user.phone || "",
        profileImage: user.profileImage || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const fetchOwnerData = async () => {
    try {
      let shopData = null;

      try {
        const shopRes = await barberShopAPI.getOwnerShop();
        shopData = shopRes.data.data;
      } catch (apiError) {
        const status = apiError?.response?.status;
        if (status && status !== 404 && status !== 400) {
          console.error("Failed to fetch owner shop:", apiError);
        }

        if (user?.barberShopId) {
          try {
            const shopRes = await barberShopAPI.getShopById(user.barberShopId);
            shopData = shopRes.data.data;
          } catch (fallbackError) {
            console.error("Failed to fetch shop by ID:", fallbackError);
          }
        }
      }

      if (shopData) {
        setShop(shopData);

        const [aptRes, barbersRes] = await Promise.all([
          appointmentAPI.getShopAppointments(shopData._id),
          barberAPI.getBarbersByShop(shopData._id),
        ]);

        if (aptRes.data.data) {
          setAppointments(aptRes.data.data);

          const total = aptRes.data.data.length;
          const completed = aptRes.data.data.filter(
            (apt) => apt.status === "completed",
          ).length;
          const canceled = aptRes.data.data.filter(
            (apt) => apt.status === "cancelled",
          ).length;
          const totalIncome = aptRes.data.data
            .filter((apt) => apt.status === "completed")
            .reduce((sum, apt) => sum + (apt.amount || 0), 0);
          const successRate =
            total > 0 ? Math.round((completed / total) * 100) : 0;
          const avgValue = completed > 0 ? totalIncome / completed : 0;

          setStats({
            totalBookings: total,
            totalIncome,
            canceledBookings: canceled,
            completedBookings: completed,
            successRate,
            avgBookingValue: avgValue,
          });

          // Generate notifications from appointments
          const pendingCount = aptRes.data.data.filter(
            (apt) => apt.status === "pending",
          ).length;
          const appointmentNotifications = (aptRes.data.data || [])
            .filter(
              (apt) => apt.status === "pending" || apt.status === "cancelled",
            )
            .map((apt, index) => {
              // Check if the owner is the customer (they created the appointment themselves)
              const isOwnerAppointment =
                apt.customerId?._id === user?._id ||
                apt.customerId === user?._id;

              let message;
              if (apt.status === "pending") {
                if (isOwnerAppointment) {
                  message = "You requested an appointment";
                } else {
                  message = `New appointment request from ${apt.customerId?.fullName || "customer"}`;
                }
              } else {
                // cancelled
                if (isOwnerAppointment) {
                  message = "Your appointment was cancelled";
                } else {
                  message = `Appointment cancelled by ${apt.cancelledBy || "customer"}`;
                }
              }

              return {
                id: `apt-${apt._id}`,
                type: "appointment",
                status: apt.status,
                message,
                customerName: apt.customerId?.fullName || "Customer",
                isOwnerAppointment,
                date: apt.appointmentDate,
                createdAt: apt.updatedAt || apt.createdAt,
              };
            })
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10);

          setNotifications(appointmentNotifications);
        }
        if (barbersRes.data.data) {
          setBarbers(barbersRes.data.data);
        }
      } else {
        setShop(null);
      }
    } catch (error) {
      console.error("Failed to fetch owner data:", error);
      setShop(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleSaveShopSettings = async () => {
    if (!shop?._id) return;

    setSavingSettings(true);
    setSettingsMessage({ type: "", text: "" });

    try {
      const response = await barberShopAPI.updateShop(shop._id, {
        name: shopForm.name,
        description: shopForm.description,
        phone: shopForm.phone,
        email: shopForm.email,
        location: {
          address: shopForm.address,
          city: shopForm.city,
          state: shopForm.state,
          pincode: shopForm.pincode,
        },
      });
      setShop(response.data.data);
      setSettingsMessage({ type: "success", text: "Shop settings updated." });
    } catch (error) {
      setSettingsMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update shop settings",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveProfileSettings = async () => {
    setSavingSettings(true);
    setSettingsMessage({ type: "", text: "" });

    try {
      await updateProfile({
        fullName: profileForm.fullName,
        phone: profileForm.phone,
        profileImage: profileForm.profileImage,
        bio: profileForm.bio,
      });
      setSettingsMessage({ type: "success", text: "Profile updated." });
    } catch (error) {
      setSettingsMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const barberPerformance = barbers
    .map((barber) => {
      const completedAppointments = appointments.filter(
        (apt) =>
          apt.status === "completed" &&
          (apt.barberId?._id || apt.barberId) === barber._id,
      );
      const revenue = completedAppointments.reduce(
        (sum, apt) => sum + (apt.amount || 0),
        0,
      );

      return {
        id: barber._id,
        name: barber.userId?.fullName || "Barber",
        completed: completedAppointments.length,
        revenue,
        rating: barber.rating || 0,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.completed - a.completed)
    .slice(0, 5);

  const navItems = [
    { icon: <BarChart />, label: "Dashboard", value: "dashboard" },
    { icon: <People />, label: "Workers", value: "workers" },
    { icon: <Assignment />, label: "Services", value: "services" },
    { icon: <CalendarToday />, label: "Appointments", value: "appointments" },
    { icon: <TrendingUp />, label: "Analytics", value: "analytics" },
    { icon: <Settings />, label: "Settings", value: "settings" },
  ];

  const drawer = (
    <Box
      sx={{
        width: drawerWidth,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background:
          "linear-gradient(180deg, #0a0e27 0%, #1a1f3a 50%, #0f1419 100%)",
        borderRight: "1px solid rgba(244, 192, 69, 0.15)",
        boxShadow: "4px 0 20px rgba(0, 0, 0, 0.5)",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background:
            "linear-gradient(90deg, transparent, rgba(244, 192, 69, 0.5), transparent)",
          animation: "shimmer 3s infinite",
        },
        "@keyframes shimmer": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      }}
    >
      {/* Logo Section */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          "&::after": {
            content: '""',
            position: "absolute",
            bottom: 0,
            left: "20%",
            right: "20%",
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(244, 192, 69, 0.3), transparent)",
          },
        }}
      >
        <Tooltip title="Barbershop Analytics" placement="right" arrow>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              background:
                "linear-gradient(135deg, rgba(244, 192, 69, 0.9) 0%, rgba(244, 192, 69, 0.6) 100%)",
              boxShadow:
                "0 4px 20px rgba(244, 192, 69, 0.4), 0 0 0 3px rgba(244, 192, 69, 0.1)",
              fontWeight: 700,
              fontSize: "1.5rem",
              cursor: "pointer",
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "scale(1.1) rotate(5deg)",
                boxShadow:
                  "0 6px 30px rgba(244, 192, 69, 0.6), 0 0 0 4px rgba(244, 192, 69, 0.2)",
              },
            }}
          >
            <Business sx={{ fontSize: "1.8rem" }} />
          </Avatar>
        </Tooltip>
      </Box>

      {/* Navigation Items */}
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 1.5,
          px: 1,
          py: 2,
        }}
      >
        {navItems.map((item, index) => {
          const isActive = activeTab === item.value;
          return (
            <Tooltip key={index} title={item.label} placement="right" arrow>
              <Box
                onClick={() => setActiveTab(item.value)}
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  minHeight: 56,
                  borderRadius: 2,
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: isActive
                    ? "linear-gradient(135deg, rgba(244, 192, 69, 0.2) 0%, rgba(244, 192, 69, 0.1) 100%)"
                    : "transparent",
                  border: isActive
                    ? "1px solid rgba(244, 192, 69, 0.3)"
                    : "1px solid transparent",
                  boxShadow: isActive
                    ? "0 4px 15px rgba(244, 192, 69, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
                    : "none",
                  "&::before": isActive
                    ? {
                        content: '""',
                        position: "absolute",
                        left: 0,
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "3px",
                        height: "60%",
                        background:
                          "linear-gradient(180deg, rgba(244, 192, 69, 0.8) 0%, rgba(244, 192, 69, 0.4) 100%)",
                        borderRadius: "0 4px 4px 0",
                        boxShadow: "0 0 10px rgba(244, 192, 69, 0.6)",
                      }
                    : {},
                  "&:hover": {
                    background: isActive
                      ? "linear-gradient(135deg, rgba(244, 192, 69, 0.25) 0%, rgba(244, 192, 69, 0.15) 100%)"
                      : "linear-gradient(135deg, rgba(244, 192, 69, 0.1) 0%, rgba(244, 192, 69, 0.05) 100%)",
                    transform: "translateX(4px)",
                    borderColor: "rgba(244, 192, 69, 0.3)",
                    boxShadow: "0 4px 15px rgba(244, 192, 69, 0.15)",
                  },
                  "&:active": {
                    transform: "translateX(2px) scale(0.98)",
                  },
                }}
              >
                <Box
                  sx={{
                    color: isActive
                      ? "primary.main"
                      : "rgba(255, 255, 255, 0.6)",
                    transition: "all 0.3s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    filter: isActive
                      ? "drop-shadow(0 0 8px rgba(244, 192, 69, 0.6))"
                      : "none",
                    "& svg": {
                      fontSize: "1.75rem",
                      transition: "all 0.3s ease",
                    },
                    "&:hover svg": {
                      transform: "scale(1.1)",
                    },
                  }}
                >
                  {item.icon}
                </Box>
              </Box>
            </Tooltip>
          );
        })}
      </Box>

      {/* Logout Section */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: "20%",
            right: "20%",
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(244, 192, 69, 0.3), transparent)",
          },
        }}
      >
        <Tooltip title="Logout" placement="right" arrow>
          <IconButton
            onClick={logout}
            sx={{
              color: "rgba(255, 255, 255, 0.6)",
              width: 56,
              height: 56,
              borderRadius: 2,
              transition: "all 0.3s ease",
              border: "1px solid transparent",
              "&:hover": {
                color: "#ff6b6b",
                background:
                  "linear-gradient(135deg, rgba(255, 107, 107, 0.15) 0%, rgba(255, 107, 107, 0.05) 100%)",
                borderColor: "rgba(255, 107, 107, 0.3)",
                transform: "scale(1.05)",
                boxShadow: "0 4px 15px rgba(255, 107, 107, 0.2)",
                "& svg": {
                  filter: "drop-shadow(0 0 8px rgba(255, 107, 107, 0.6))",
                },
              },
            }}
          >
            <Logout sx={{ fontSize: "1.5rem" }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!shop) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          p: 4,
        }}
      >
        <Paper sx={{ p: 4, textAlign: "center", maxWidth: 500 }}>
          <Typography variant="h4" sx={{ mb: 2 }}>
            📦 Shop Setup Required
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your barber shop hasn't been set up yet. Contact the administrator
            to create your shop profile and start managing appointments.
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="contained"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
            <Button variant="outlined" onClick={logout}>
              Logout
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      {/* Sidebar */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              bgcolor: "background.paper",
            },
          }}
        >
          {drawer}
        </Drawer>
      )}

      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            "& .MuiDrawer-paper": {
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
      )}

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          bgcolor: "background.default",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: "background.paper",
            color: "text.primary",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            width: "100%",
          }}
        >
          <Toolbar sx={{ width: "100%", px: { xs: 2, md: 4 } }}>
            {isMobile && (
              <IconButton
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2, color: "text.primary" }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
              Barbershop analytics
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              {/* <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  bgcolor: "rgba(255, 255, 255, 0.05)",
                  p: 0.5,
                  borderRadius: 1,
                }}
              >
                {["d", "w", "m", "y"].map((range) => (
                  <Button
                    key={range}
                    size="small"
                    variant={timeRange === range ? "contained" : "outlined"}
                    onClick={() => setTimeRange(range)}
                    sx={{
                      minWidth: 32,
                      bgcolor:
                        timeRange === range ? "primary.main" : "transparent",
                      color:
                        timeRange === range
                          ? "primary.contrastText"
                          : "text.secondary",
                      "&:hover": {
                        bgcolor:
                          timeRange === range
                            ? "primary.main"
                            : "rgba(244, 192, 69, 0.1)",
                      },
                    }}
                  >
                    {range}
                  </Button>
                ))}
              </Box> */}
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, ml: 2 }}
              >
                <Avatar
                  sx={{
                    bgcolor: "primary.main",
                    width: 40,
                    height: 40,
                    fontSize: 16,
                  }}
                >
                  {user?.fullName?.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {user?.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Admin
                  </Typography>
                </Box>
                <NotificationMenu
                  notifications={notifications}
                  badgeCount={
                    notifications.filter((n) => n.status === "pending").length
                  }
                  onMarkAsRead={() => {
                    setNotifications([]);
                  }}
                />
              </Box>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Content */}
        <Box
          sx={{
            p: { xs: 2, md: 4 },
            width: "100%",
            maxWidth: "100%",
            flexGrow: 1,
            overflow: "auto",
            boxSizing: "border-box",
          }}
        >
          {activeTab === "dashboard" && (
            <Fade in={activeTab === "dashboard"} timeout={400}>
              <Box>
                {/* Service Tabs */}
                <Tabs
                  value={activeService}
                  onChange={(e, newValue) => setActiveService(newValue)}
                  sx={{
                    mb: 3,
                    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                    width: "100%",
                    "& .MuiTab-root": {
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.95rem",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        color: "primary.main",
                      },
                    },
                    "& .Mui-selected": {
                      color: "primary.main",
                    },
                    "& .MuiTabs-indicator": {
                      background:
                        "linear-gradient(90deg, #f4c045 0%, #d6a11c 100%)",
                      height: "3px",
                      borderRadius: "3px 3px 0 0",
                    },
                  }}
                >
                  <Tab label="All Services" value="all" />
                  {shop?.services?.slice(0, 3).map((service) => (
                    <Tab
                      key={service._id}
                      label={service.name}
                      value={service._id}
                    />
                  ))}
                </Tabs>

                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    gap: 3,
                    flexWrap: { xs: "wrap", lg: "nowrap" },
                  }}
                >
                  {/* Left Column */}
                  <Box
                    sx={{
                      flex: { xs: "1 1 100%", lg: "0 0 calc(66.666% - 16px)" },
                      minWidth: 0,
                    }}
                  >
                    <Stack spacing={3}>
                      {/* Income Chart */}
                      <Paper
                        sx={{
                          p: 3,
                          bgcolor: "background.paper",
                          borderRadius: "20px",
                          background:
                            "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(15, 23, 42, 0.9))",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.4)",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 25px 60px rgba(244, 192, 69, 0.2)",
                          },
                        }}
                      >
                        <Typography variant="h6" sx={{ mb: 1 }}>
                          Total Income
                        </Typography>
                        <Typography
                          variant="h4"
                          sx={{
                            color: "primary.main",
                            fontWeight: 700,
                            mb: 0.5,
                          }}
                        >
                          Rs {stats.totalIncome.toLocaleString()}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 3 }}
                        >
                          Income for the last week
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "flex-end",
                            justifyContent: "space-around",
                            height: 180,
                            gap: 1,
                          }}
                        >
                          {[65, 80, 70, 75, 60, 72, 68].map((height, idx) => (
                            <Box
                              key={idx}
                              sx={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                              }}
                            >
                              <Box
                                sx={{
                                  width: "100%",
                                  height: `${height}%`,
                                  bgcolor: "primary.main",
                                  borderRadius: "4px 4px 0 0",
                                  minHeight: 20,
                                  transition: "all 0.3s ease",
                                  "&:hover": {
                                    filter: "brightness(1.1)",
                                  },
                                }}
                              />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ mt: 1 }}
                              >
                                {["S", "M", "T", "W", "T", "F", "S"][idx]}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      </Paper>

                      {/* Stats Row */}
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Paper
                            sx={{
                              p: 3,
                              bgcolor: "background.paper",
                              borderRadius: "16px",
                              background:
                                "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(15, 23, 42, 0.9))",
                              border: "1px solid rgba(255, 255, 255, 0.08)",
                              boxShadow: "0 15px 40px rgba(0, 0, 0, 0.3)",
                              transition: "all 0.3s ease",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                boxShadow:
                                  "0 20px 50px rgba(244, 192, 69, 0.15)",
                              },
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 1 }}
                            >
                              Total
                            </Typography>
                            <Typography
                              variant="h4"
                              sx={{
                                color: "primary.main",
                                fontWeight: 700,
                                mb: 2,
                              }}
                            >
                              Rs {(stats.totalIncome / 1000).toFixed(0)}k
                            </Typography>
                            <Stack spacing={1}>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    bgcolor: "#ffa94d",
                                  }}
                                />
                                <Typography variant="body2">
                                  Successful deals {stats.successRate}%
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    bgcolor: "#ff6b6b",
                                  }}
                                />
                                <Typography variant="body2">
                                  Failed deals {100 - stats.successRate}%
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Paper
                            sx={{
                              p: 3,
                              bgcolor: "background.paper",
                              borderRadius: "16px",
                              background:
                                "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(15, 23, 42, 0.9))",
                              border: "1px solid rgba(255, 255, 255, 0.08)",
                              boxShadow: "0 15px 40px rgba(0, 0, 0, 0.3)",
                              transition: "all 0.3s ease",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                boxShadow:
                                  "0 20px 50px rgba(244, 192, 69, 0.15)",
                              },
                            }}
                          >
                            <Stack spacing={2}>
                              <Box sx={{ display: "flex", gap: 2 }}>
                                <Box
                                  sx={{
                                    width: 50,
                                    height: 50,
                                    bgcolor: "rgba(255, 255, 255, 0.05)",
                                    borderRadius: 1,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 28,
                                  }}
                                >
                                  💈
                                </Box>
                                <Box>
                                  <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    Haircut
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Users 324{" "}
                                    <Chip
                                      label="+45"
                                      size="small"
                                      color="success"
                                      sx={{ ml: 1, height: 20 }}
                                    />
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Providers 89{" "}
                                    <Chip
                                      label="+8"
                                      size="small"
                                      color="success"
                                      sx={{ ml: 1, height: 20 }}
                                    />
                                  </Typography>
                                </Box>
                              </Box>
                              <Box sx={{ display: "flex", gap: 2 }}>
                                <Box
                                  sx={{
                                    width: 50,
                                    height: 50,
                                    bgcolor: "rgba(255, 255, 255, 0.05)",
                                    borderRadius: 1,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 28,
                                  }}
                                >
                                  🧔
                                </Box>
                                <Box>
                                  <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    Beard Care
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Users 156{" "}
                                    <Chip
                                      label="+12"
                                      size="small"
                                      color="success"
                                      sx={{ ml: 1, height: 20 }}
                                    />
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Providers 34{" "}
                                    <Chip
                                      label="+3"
                                      size="small"
                                      color="success"
                                      sx={{ ml: 1, height: 20 }}
                                    />
                                  </Typography>
                                </Box>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                      </Grid>
                    </Stack>
                  </Box>

                  {/* Right Column */}
                  <Box
                    sx={{
                      flex: { xs: "1 1 100%", lg: "0 0 calc(33.333% - 16px)" },
                      minWidth: 0,
                    }}
                  >
                    <Stack spacing={3}>
                      {/* Number of Deals */}
                      <Paper
                        sx={{
                          p: 3,
                          textAlign: "center",
                          borderRadius: "20px",
                          background:
                            "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(15, 23, 42, 0.9))",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.4)",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 25px 60px rgba(244, 192, 69, 0.2)",
                          },
                        }}
                      >
                        <Typography variant="h6" sx={{ mb: 2 }}>
                          Number of deals
                        </Typography>
                        <Box
                          sx={{
                            position: "relative",
                            display: "inline-flex",
                            mb: 2,
                          }}
                        >
                          <CircularProgress
                            variant="determinate"
                            value={stats.successRate}
                            size={120}
                            thickness={4}
                            sx={{
                              color: "primary.main",
                              "& .MuiCircularProgress-circle": {
                                strokeLinecap: "round",
                              },
                            }}
                          />
                          <Box
                            sx={{
                              top: 0,
                              left: 0,
                              bottom: 0,
                              right: 0,
                              position: "absolute",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                              {stats.totalBookings}
                            </Typography>
                          </Box>
                        </Box>
                        <Stack spacing={1}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "warning.main",
                              }}
                            />
                            <Typography variant="body2">
                              {stats.successRate}% Successful
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "error.main",
                              }}
                            />
                            <Typography variant="body2">
                              {100 - stats.successRate}% Unsuccessful
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>

                      {/* Total Users */}
                      <Paper
                        sx={{
                          p: 3,
                          textAlign: "center",
                          borderRadius: "20px",
                          background:
                            "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(15, 23, 42, 0.9))",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.4)",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 25px 60px rgba(244, 192, 69, 0.2)",
                          },
                        }}
                      >
                        <Typography variant="h6" sx={{ mb: 2 }}>
                          Total number of users
                        </Typography>
                        <Box
                          sx={{
                            position: "relative",
                            display: "inline-flex",
                            mb: 2,
                          }}
                        >
                          <CircularProgress
                            variant="determinate"
                            value={75}
                            size={120}
                            thickness={4}
                            sx={{
                              color: "warning.main",
                              "& .MuiCircularProgress-circle": {
                                strokeLinecap: "round",
                              },
                            }}
                          />
                          <Box
                            sx={{
                              top: 0,
                              left: 0,
                              bottom: 0,
                              right: 0,
                              position: "absolute",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                              {barbers.length + 5}
                            </Typography>
                          </Box>
                        </Box>
                        <Stack spacing={1}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "warning.main",
                              }}
                            />
                            <Typography variant="body2">47% Users</Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "text.secondary",
                              }}
                            />
                            <Typography variant="body2">53% Barbers</Typography>
                          </Box>
                        </Stack>
                      </Paper>

                      {/* Top Providers */}
                      <Paper
                        sx={{
                          p: 3,
                          textAlign: "center",
                          borderRadius: "20px",
                          background:
                            "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(15, 23, 42, 0.9))",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.4)",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 25px 60px rgba(244, 192, 69, 0.2)",
                          },
                        }}
                      >
                        <Typography variant="h6" sx={{ mb: 1 }}>
                          Top providers
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2 }}
                        >
                          See the most popular providers
                        </Typography>
                        <Button variant="outlined" size="small" sx={{ mb: 2 }}>
                          See all
                        </Button>
                        <Box sx={{ fontSize: 80, opacity: 0.3 }}>💈</Box>
                      </Paper>
                    </Stack>
                  </Box>
                </Box>
              </Box>
            </Fade>
          )}

          {activeTab === "workers" && shop && (
            <Fade in={activeTab === "workers"} timeout={400}>
              <Box>
                <WorkerManagement shopId={shop._id} />
              </Box>
            </Fade>
          )}

          {activeTab === "services" && shop && (
            <Fade in={activeTab === "services"} timeout={400}>
              <Box>
                <ServiceManagement shopId={shop._id} />
              </Box>
            </Fade>
          )}

          {activeTab === "appointments" && shop && (
            <Fade in={activeTab === "appointments"} timeout={400}>
              <Box>
                <AppointmentsView shopId={shop._id} />
              </Box>
            </Fade>
          )}

          {activeTab === "analytics" && (
            <Box>
              <Typography variant="h5" sx={{ mb: 2 }}>
                Analytics
              </Typography>
              <Grid container spacing={3} sx={{ mb: 3 }}>
                {[
                  { label: "Total Bookings", value: stats.totalBookings },
                  { label: "Completed", value: stats.completedBookings },
                  { label: "Cancelled", value: stats.canceledBookings },
                  {
                    label: "Revenue",
                    value: `Rs ${stats.totalIncome.toFixed(0)}`,
                  },
                ].map((item) => (
                  <Grid item xs={12} sm={6} md={3} key={item.label}>
                    <Paper
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "rgba(244, 192, 69, 0.08)",
                        border: "1px solid rgba(244, 192, 69, 0.2)",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {item.label}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        {item.value}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Top Barbers
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Barber</TableCell>
                        <TableCell>Completed</TableCell>
                        <TableCell>Revenue</TableCell>
                        <TableCell>Rating</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {barberPerformance.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} align="center">
                            <Typography color="text.secondary">
                              No completed appointments yet.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        barberPerformance.map((barber) => (
                          <TableRow key={barber.id}>
                            <TableCell>{barber.name}</TableCell>
                            <TableCell>{barber.completed}</TableCell>
                            <TableCell>
                              Rs {barber.revenue.toFixed(0)}
                            </TableCell>
                            <TableCell>{barber.rating}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Box>
          )}

          {activeTab === "settings" && (
            <Box>
              <Typography variant="h5" sx={{ mb: 2 }}>
                Settings
              </Typography>
              {settingsMessage.text && (
                <Alert severity={settingsMessage.type} sx={{ mb: 2 }}>
                  {settingsMessage.text}
                </Alert>
              )}
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Shop Profile
                    </Typography>
                    <Stack spacing={2}>
                      <TextField
                        label="Shop Name"
                        value={shopForm.name}
                        onChange={(event) =>
                          setShopForm((prev) => ({
                            ...prev,
                            name: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        label="Description"
                        value={shopForm.description}
                        onChange={(event) =>
                          setShopForm((prev) => ({
                            ...prev,
                            description: event.target.value,
                          }))
                        }
                        fullWidth
                        multiline
                        minRows={3}
                      />
                      <TextField
                        label="Phone"
                        value={shopForm.phone}
                        onChange={(event) =>
                          setShopForm((prev) => ({
                            ...prev,
                            phone: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        label="Email"
                        value={shopForm.email}
                        onChange={(event) =>
                          setShopForm((prev) => ({
                            ...prev,
                            email: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <Divider />
                      <TextField
                        label="Address"
                        value={shopForm.address}
                        onChange={(event) =>
                          setShopForm((prev) => ({
                            ...prev,
                            address: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            label="City"
                            value={shopForm.city}
                            onChange={(event) =>
                              setShopForm((prev) => ({
                                ...prev,
                                city: event.target.value,
                              }))
                            }
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            label="State"
                            value={shopForm.state}
                            onChange={(event) =>
                              setShopForm((prev) => ({
                                ...prev,
                                state: event.target.value,
                              }))
                            }
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            label="Pincode"
                            value={shopForm.pincode}
                            onChange={(event) =>
                              setShopForm((prev) => ({
                                ...prev,
                                pincode: event.target.value,
                              }))
                            }
                            fullWidth
                          />
                        </Grid>
                      </Grid>
                      <Button
                        variant="contained"
                        onClick={handleSaveShopSettings}
                        disabled={savingSettings}
                      >
                        Save Shop Settings
                      </Button>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Owner Profile
                    </Typography>
                    <Stack spacing={2}>
                      <TextField
                        label="Full Name"
                        value={profileForm.fullName}
                        onChange={(event) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            fullName: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        label="Phone"
                        value={profileForm.phone}
                        onChange={(event) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            phone: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        label="Profile Image URL"
                        value={profileForm.profileImage}
                        onChange={(event) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            profileImage: event.target.value,
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        label="Bio"
                        value={profileForm.bio}
                        onChange={(event) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            bio: event.target.value,
                          }))
                        }
                        fullWidth
                        multiline
                        minRows={3}
                      />
                      <Button
                        variant="contained"
                        onClick={handleSaveProfileSettings}
                        disabled={savingSettings}
                      >
                        Save Profile
                      </Button>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default OwnerDashboard;
