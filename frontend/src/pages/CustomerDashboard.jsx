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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  Stack,
  useTheme,
  useMediaQuery,
  Divider,
  TextField,
  Rating,
  Alert,
} from "@mui/material";
import {
  Home,
  CalendarToday,
  Add,
  Person,
  Logout,
  Notifications,
  Menu as MenuIcon,
  CheckCircle,
  Schedule,
  Cancel,
  Settings,
} from "@mui/icons-material";
import { appointmentAPI, reviewAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import NotificationMenu from "../components/NotificationMenu";

const drawerWidth = 240;

const CustomerDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("home");
  const [timeFilter, setTimeFilter] = useState("upcoming");
  const [stats, setStats] = useState({
    totalAppointments: 0,
    completed: 0,
    upcoming: 0,
    cancelled: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: "" });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewedAppointmentIds, setReviewedAppointmentIds] = useState([]);
  const [settingsForm, setSettingsForm] = useState({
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
    fetchAppointments();
    fetchReviews();
  }, []);

  useEffect(() => {
    if (user) {
      setSettingsForm({
        fullName: user.fullName || "",
        phone: user.phone || "",
        profileImage: user.profileImage || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const fetchAppointments = async () => {
    try {
      const response = await appointmentAPI.getCustomerAppointments();
      setAppointments(response.data.data || []);

      const total = response.data.data?.length || 0;
      const completed =
        response.data.data?.filter((apt) => apt.status === "completed")
          .length || 0;
      const upcoming =
        response.data.data?.filter(
          (apt) => apt.status === "confirmed" || apt.status === "pending",
        ).length || 0;
      const cancelled =
        response.data.data?.filter((apt) => apt.status === "cancelled")
          .length || 0;

      setStats({ totalAppointments: total, completed, upcoming, cancelled });

      // Generate notifications from appointments
      const appointmentNotifications = (response.data.data || [])
        .filter(
          (apt) =>
            apt.status === "confirmed" ||
            apt.status === "pending" ||
            apt.status === "cancelled",
        )
        .map((apt, index) => ({
          id: `apt-${apt._id}`,
          type: "appointment",
          status: apt.status,
          message: `Appointment ${apt.status}`,
          barberName: apt.barberId?.userId?.fullName || "Barber",
          date: apt.appointmentDate,
          createdAt: apt.updatedAt || apt.createdAt,
        }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10); // Show last 10 notifications

      setNotifications(appointmentNotifications);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getMyReviews();
      const reviewList = response.data.data || [];
      setReviewedAppointmentIds(
        reviewList.map((review) => review.appointmentId),
      );
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await appointmentAPI.cancelAppointment(appointmentId, {
          reason: "Cancelled by customer",
        });
        fetchAppointments();
      } catch (error) {
        console.error("Failed to cancel appointment:", error);
      }
    }
  };

  const handleOpenReviewDialog = (appointment) => {
    setSelectedAppointment(appointment);
    setReviewForm({ rating: 0, comment: "" });
    setReviewError("");
    setReviewDialogOpen(true);
  };

  const handleCloseReviewDialog = () => {
    setReviewDialogOpen(false);
    setSelectedAppointment(null);
    setReviewForm({ rating: 0, comment: "" });
    setReviewError("");
  };

  const handleSubmitReview = async () => {
    if (!selectedAppointment) return;

    if (reviewForm.rating < 1) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (reviewForm.comment.trim().length < 10) {
      setReviewError("Comment must be at least 10 characters.");
      return;
    }

    setReviewSubmitting(true);
    setReviewError("");

    try {
      await reviewAPI.createReview({
        appointmentId: selectedAppointment._id,
        barberShopId:
          selectedAppointment.barberShopId?._id ||
          selectedAppointment.barberShopId,
        barberId:
          selectedAppointment.barberId?._id || selectedAppointment.barberId,
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      });

      setReviewedAppointmentIds((prev) => [
        ...new Set([...prev, selectedAppointment._id]),
      ]);
      handleCloseReviewDialog();
    } catch (error) {
      setReviewError(
        error.response?.data?.message || "Failed to submit review",
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    setSettingsMessage({ type: "", text: "" });

    try {
      await updateProfile({
        fullName: settingsForm.fullName,
        phone: settingsForm.phone,
        profileImage: settingsForm.profileImage,
        bio: settingsForm.bio,
      });
      setSettingsMessage({
        type: "success",
        text: "Settings updated successfully.",
      });
    } catch (error) {
      setSettingsMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update settings",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "success";
      case "pending":
        return "warning";
      case "confirmed":
        return "info";
      case "cancelled":
        return "error";
      default:
        return "default";
    }
  };

  const getFilteredAppointments = () => {
    switch (timeFilter) {
      case "completed":
        return appointments.filter((apt) => apt.status === "completed");
      case "upcoming":
        return appointments.filter(
          (apt) => apt.status === "confirmed" || apt.status === "pending",
        );
      case "cancelled":
        return appointments.filter((apt) => apt.status === "cancelled");
      default:
        return appointments;
    }
  };

  const pendingReviewAppointments = appointments.filter(
    (apt) =>
      apt.status === "completed" && !reviewedAppointmentIds.includes(apt._id),
  );

  const navItems = [
    { icon: <Home />, label: "Home", value: "home" },
    {
      icon: <CalendarToday />,
      label: "My Appointments",
      value: "appointments",
    },
    { icon: <Add />, label: "Book Service", value: "bookings" },
    { icon: <Person />, label: "Profile", value: "profile" },
    { icon: <Settings />, label: "Settings", value: "settings" },
  ];

  const drawer = (
    <Box
      sx={{
        width: drawerWidth,
        bgcolor: "background.paper",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid rgba(244, 192, 69, 0.1)",
      }}
    >
      <Box sx={{ p: 3, borderBottom: "1px solid rgba(244, 192, 69, 0.15)" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
            <CalendarToday />
          </Avatar>
          <Typography
            variant="h6"
            sx={{ color: "primary.main", fontWeight: 600 }}
          >
            Dashboard
          </Typography>
        </Box>
      </Box>
      <Box sx={{ flexGrow: 1, p: 2 }}>
        {navItems.map((item) => (
          <Button
            key={item.value}
            fullWidth
            startIcon={item.icon}
            onClick={() => {
              setActiveView(item.value);
              if (isMobile) setMobileOpen(false);
            }}
            sx={{
              justifyContent: "flex-start",
              mb: 1,
              color:
                activeView === item.value ? "primary.main" : "text.secondary",
              bgcolor:
                activeView === item.value
                  ? "rgba(244, 192, 69, 0.1)"
                  : "transparent",
              borderLeft:
                activeView === item.value
                  ? "3px solid"
                  : "3px solid transparent",
              borderColor:
                activeView === item.value ? "primary.main" : "transparent",
              "&:hover": {
                bgcolor: "rgba(244, 192, 69, 0.05)",
              },
            }}
          >
            {item.label}
          </Button>
        ))}
      </Box>
      <Box sx={{ p: 2, borderTop: "1px solid rgba(244, 192, 69, 0.1)" }}>
        <Button
          fullWidth
          startIcon={<Logout />}
          onClick={logout}
          sx={{
            justifyContent: "flex-start",
            color: "text.secondary",
            "&:hover": {
              bgcolor: "rgba(244, 192, 69, 0.05)",
            },
          }}
        >
          Logout
        </Button>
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
        }}
      >
        {/* Header */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: "rgba(244, 192, 69, 0.1)",
            borderBottom: "1px solid rgba(244, 192, 69, 0.2)",
          }}
        >
          <Toolbar>
            {isMobile && (
              <IconButton
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2, color: "text.primary" }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block" }}
              >
                Customer Dashboard
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                My Appointments
              </Typography>
            </Box>
            <Stack direction="row" spacing={2} alignItems="center">
              <NotificationMenu
                notifications={notifications}
                badgeCount={stats.upcoming}
                onMarkAsRead={() => {
                  // Mark notifications as read (could be implemented with backend)
                  setNotifications([]);
                }}
              />
              <Avatar
                sx={{
                  bgcolor: "primary.main",
                  width: 40,
                  height: 40,
                }}
              >
                {user?.fullName?.charAt(0) || "C"}
              </Avatar>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Content */}
        <Box sx={{ p: { xs: 2, md: 4 } }}>
          {activeView === "home" && (
            <>
              {/* Stats Cards */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                {[
                  {
                    label: "Total Appointments",
                    value: stats.totalAppointments,
                    icon: <CalendarToday />,
                    color: "primary",
                  },
                  {
                    label: "Completed",
                    value: stats.completed,
                    icon: <CheckCircle />,
                    color: "success",
                  },
                  {
                    label: "Upcoming",
                    value: stats.upcoming,
                    icon: <Schedule />,
                    color: "info",
                  },
                  {
                    label: "Cancelled",
                    value: stats.cancelled,
                    icon: <Cancel />,
                    color: "error",
                  },
                ].map((stat, idx) => (
                  <Grid item xs={12} sm={6} md={3} key={idx}>
                    <Card
                      sx={{
                        bgcolor: "rgba(244, 192, 69, 0.1)",
                        border: "1px solid rgba(244, 192, 69, 0.2)",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: 4,
                        },
                      }}
                    >
                      <CardContent>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 2 }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: `${stat.color}.main`,
                              width: 60,
                              height: 60,
                            }}
                          >
                            {stat.icon}
                          </Avatar>
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                textTransform: "uppercase",
                                letterSpacing: 0.5,
                              }}
                            >
                              {stat.label}
                            </Typography>
                            <Typography
                              variant="h4"
                              sx={{ color: "primary.main", fontWeight: 600 }}
                            >
                              {stat.value}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Upcoming Appointments */}
              <Paper
                sx={{
                  p: 3,
                  bgcolor: "background.paper",
                  border: "1px solid rgba(244, 192, 69, 0.2)",
                }}
              >
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Upcoming Appointments
                </Typography>
                <Grid container spacing={3}>
                  {appointments
                    .filter(
                      (apt) =>
                        apt.status === "confirmed" || apt.status === "pending",
                    )
                    .slice(0, 3)
                    .map((apt) => (
                      <Grid item xs={12} sm={6} md={4} key={apt._id}>
                        <Card
                          sx={{
                            bgcolor: "rgba(244, 192, 69, 0.08)",
                            border: "1px solid rgba(244, 192, 69, 0.15)",
                            transition: "all 0.3s ease",
                            "&:hover": {
                              borderColor: "rgba(244, 192, 69, 0.3)",
                              transform: "translateY(-4px)",
                            },
                          }}
                        >
                          <CardContent>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "start",
                                mb: 2,
                              }}
                            >
                              <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, flex: 1 }}
                              >
                                {apt.barberShopId?.name || "Barbershop"}
                              </Typography>
                              <Chip
                                label={apt.status}
                                color={getStatusColor(apt.status)}
                                size="small"
                              />
                            </Box>
                            <Stack spacing={1}>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                📅{" "}
                                {new Date(
                                  apt.appointmentDate,
                                ).toLocaleDateString()}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                ⏱️ {apt.timeSlot || "TBD"}
                              </Typography>
                              <Typography
                                variant="body1"
                                sx={{ fontWeight: 600, color: "primary.main" }}
                              >
                                💰 Rs {apt.amount || 0}
                              </Typography>
                            </Stack>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  {appointments.filter(
                    (apt) =>
                      apt.status === "confirmed" || apt.status === "pending",
                  ).length === 0 && (
                    <Grid item xs={12}>
                      <Typography
                        variant="body1"
                        color="text.secondary"
                        textAlign="center"
                        sx={{ py: 4 }}
                      >
                        No upcoming appointments
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            </>
          )}

          {activeView === "appointments" && (
            <>
              <Tabs
                value={timeFilter}
                onChange={(e, newValue) => setTimeFilter(newValue)}
                sx={{
                  mb: 3,
                  borderBottom: "1px solid rgba(244, 192, 69, 0.1)",
                }}
              >
                <Tab label="All" value="all" />
                <Tab label="Upcoming" value="upcoming" />
                <Tab label="Completed" value="completed" />
                <Tab label="Cancelled" value="cancelled" />
              </Tabs>

              {pendingReviewAppointments.length > 0 && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  You have {pendingReviewAppointments.length} completed
                  appointment(s) waiting for a review.
                </Alert>
              )}

              <TableContainer
                component={Paper}
                sx={{
                  bgcolor: "background.paper",
                  border: "1px solid rgba(244, 192, 69, 0.2)",
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "rgba(244, 192, 69, 0.1)" }}>
                      <TableCell
                        sx={{ fontWeight: 600, color: "primary.main" }}
                      >
                        Shop Name
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 600, color: "primary.main" }}
                      >
                        Date
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 600, color: "primary.main" }}
                      >
                        Time
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 600, color: "primary.main" }}
                      >
                        Amount
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 600, color: "primary.main" }}
                      >
                        Status
                      </TableCell>
                      <TableCell
                        sx={{ fontWeight: 600, color: "primary.main" }}
                      >
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {getFilteredAppointments().map((apt) => (
                      <TableRow
                        key={apt._id}
                        sx={{
                          "&:hover": {
                            bgcolor: "rgba(244, 192, 69, 0.05)",
                          },
                        }}
                      >
                        <TableCell>{apt.barberShopId?.name || "N/A"}</TableCell>
                        <TableCell>
                          {new Date(apt.appointmentDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{apt.timeSlot || "N/A"}</TableCell>
                        <TableCell>Rs {apt.amount || 0}</TableCell>
                        <TableCell>
                          <Chip
                            label={apt.status}
                            color={getStatusColor(apt.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {apt.status === "pending" && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => handleCancelAppointment(apt._id)}
                            >
                              Cancel
                            </Button>
                          )}
                          {apt.status === "completed" &&
                            (reviewedAppointmentIds.includes(apt._id) ? (
                              <Button size="small" variant="text" disabled>
                                Reviewed
                              </Button>
                            ) : (
                              <Button
                                size="small"
                                variant="outlined"
                                color="success"
                                onClick={() => handleOpenReviewDialog(apt)}
                              >
                                Leave Review
                              </Button>
                            ))}
                        </TableCell>
                      </TableRow>
                    ))}
                    {getFilteredAppointments().length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography variant="body1" color="text.secondary">
                            No appointments found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {activeView === "profile" && (
            <Paper
              sx={{
                p: 4,
                bgcolor: "background.paper",
                border: "1px solid rgba(244, 192, 69, 0.2)",
              }}
            >
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                My Profile
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Name
                  </Typography>
                  <Typography variant="h6">
                    {user?.fullName || "N/A"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Email
                  </Typography>
                  <Typography variant="h6">{user?.email || "N/A"}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Phone
                  </Typography>
                  <Typography variant="h6">{user?.phone || "N/A"}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Member Since
                  </Typography>
                  <Typography variant="h6">
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "N/A"}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          )}

          {activeView === "settings" && (
            <Paper
              sx={{
                p: 4,
                bgcolor: "background.paper",
                border: "1px solid rgba(244, 192, 69, 0.2)",
              }}
            >
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                Settings
              </Typography>
              {settingsMessage.text && (
                <Alert severity={settingsMessage.type} sx={{ mb: 2 }}>
                  {settingsMessage.text}
                </Alert>
              )}
              <Stack spacing={3}>
                <TextField
                  label="Full Name"
                  value={settingsForm.fullName}
                  onChange={(event) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      fullName: event.target.value,
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Phone"
                  value={settingsForm.phone}
                  onChange={(event) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      phone: event.target.value,
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Profile Image URL"
                  value={settingsForm.profileImage}
                  onChange={(event) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      profileImage: event.target.value,
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Bio"
                  value={settingsForm.bio}
                  onChange={(event) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      bio: event.target.value,
                    }))
                  }
                  fullWidth
                  multiline
                  minRows={3}
                />
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    variant="contained"
                    onClick={handleSaveSettings}
                    disabled={savingSettings}
                  >
                    Save Settings
                  </Button>
                </Box>
              </Stack>
            </Paper>
          )}

          {activeView === "bookings" && (
            <Paper
              sx={{
                p: 4,
                textAlign: "center",
                bgcolor: "background.paper",
                border: "1px solid rgba(244, 192, 69, 0.2)",
              }}
            >
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
                Book a Service
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Browse our barbershops and book your next appointment
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate("/")}
              >
                Browse Shops
              </Button>
            </Paper>
          )}

          <Dialog
            open={reviewDialogOpen}
            onClose={handleCloseReviewDialog}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle>Leave a Review</DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {selectedAppointment?.barberId?.userId?.fullName || "Barber"} ·{" "}
                {selectedAppointment?.barberShopId?.name || "Barbershop"}
              </Typography>
              <Stack spacing={2}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Typography variant="body2" sx={{ minWidth: 100 }}>
                    Rating
                  </Typography>
                  <Rating
                    value={reviewForm.rating}
                    onChange={(event, newValue) =>
                      setReviewForm((prev) => ({
                        ...prev,
                        rating: newValue || 0,
                      }))
                    }
                  />
                </Box>
                <TextField
                  label="Review"
                  value={reviewForm.comment}
                  onChange={(event) =>
                    setReviewForm((prev) => ({
                      ...prev,
                      comment: event.target.value,
                    }))
                  }
                  multiline
                  minRows={3}
                  placeholder="Share your experience..."
                  fullWidth
                />
                {reviewError && <Alert severity="error">{reviewError}</Alert>}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={handleCloseReviewDialog} variant="text">
                Cancel
              </Button>
              <Button
                onClick={handleSubmitReview}
                variant="contained"
                disabled={reviewSubmitting}
              >
                {reviewSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>
    </Box>
  );
};

export default CustomerDashboard;
