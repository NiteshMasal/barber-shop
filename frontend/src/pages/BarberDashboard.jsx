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
  CircularProgress,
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
  Rating,
  TextField,
  Alert,
  Divider,
} from "@mui/material";
import {
  Home,
  CalendarToday,
  AccessTime,
  Person,
  Logout,
  Notifications,
  Menu as MenuIcon,
  CheckCircle,
  Schedule,
  Star,
  Add,
  Delete,
  Save,
  Settings,
} from "@mui/icons-material";
import { barberAPI, appointmentAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import NotificationMenu from "../components/NotificationMenu";

const drawerWidth = 240;

const BarberDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [barber, setBarber] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("home");
  const [stats, setStats] = useState({
    totalAppointments: 0,
    completed: 0,
    pending: 0,
    rating: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [availability, setAvailability] = useState({
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: [],
  });
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState({
    type: "",
    text: "",
  });
  const [settingsMessage, setSettingsMessage] = useState({
    type: "",
    text: "",
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
  });
  const [barberForm, setBarberForm] = useState({
    specialization: "",
    experience: 0,
    bio: "",
    profileImage: "",
  });

  useEffect(() => {
    fetchBarberData();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  useEffect(() => {
    if (barber) {
      setBarberForm({
        specialization: (barber.specialization || []).join(", "),
        experience: barber.experience || 0,
        bio: barber.bio || "",
        profileImage: barber.profileImage || "",
      });
    }
  }, [barber]);

  const fetchBarberData = async () => {
    try {
      const barbersRes = await barberAPI.getMyProfile();

      if (barbersRes.data.data) {
        const barberData = barbersRes.data.data;
        setBarber(barberData);

        // Set availability from barber data
        if (barberData.availability) {
          setAvailability(barberData.availability);
        }

        // Fetch appointments using barber ID
        try {
          const aptsRes = await barberAPI.getAppointments(barberData._id);
          if (aptsRes.data.data) {
            setAppointments(aptsRes.data.data || []);

            const total = aptsRes.data.data.length;
            const completed = aptsRes.data.data.filter(
              (apt) => apt.status === "completed",
            ).length;
            const pending = aptsRes.data.data.filter(
              (apt) => apt.status === "pending" || apt.status === "confirmed",
            ).length;

            setStats({
              totalAppointments: total,
              completed,
              pending,
              rating: barberData.rating || 0,
            });

            // Generate notifications from appointments
            const appointmentNotifications = (aptsRes.data.data || [])
              .filter(
                (apt) => apt.status === "pending" || apt.status === "confirmed",
              )
              .map((apt, index) => ({
                id: `apt-${apt._id}`,
                type: "appointment",
                status: apt.status,
                message: `New ${apt.status} appointment`,
                customerName: apt.customerId?.fullName || "Customer",
                date: apt.appointmentDate,
                createdAt: apt.updatedAt || apt.createdAt,
              }))
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 10);

            setNotifications(appointmentNotifications);
          }
        } catch (aptError) {
          console.error("Failed to fetch appointments:", aptError);
          setAppointments([]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch barber data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAppointment = async (appointmentId) => {
    try {
      await appointmentAPI.updateStatus(appointmentId, { status: "confirmed" });
      fetchBarberData();
    } catch (error) {
      console.error("Failed to confirm appointment:", error);
    }
  };

  const handleCompleteAppointment = async (appointmentId) => {
    try {
      await appointmentAPI.updateStatus(appointmentId, { status: "completed" });
      fetchBarberData();
    } catch (error) {
      console.error("Failed to complete appointment:", error);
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

  const handleAddTimeSlot = (day) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: [...prev[day], { startTime: "09:00", endTime: "17:00" }],
    }));
  };

  const handleRemoveTimeSlot = (day, index) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index),
    }));
  };

  const handleTimeSlotChange = (day, index, field, value) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: prev[day].map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot,
      ),
    }));
  };

  const handleSaveAvailability = async () => {
    if (!barber?._id) {
      setAvailabilityMessage({
        type: "error",
        text: "Barber profile not found",
      });
      return;
    }

    setAvailabilityLoading(true);
    setAvailabilityMessage({ type: "", text: "" });

    try {
      // Update each day's availability
      const days = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ];

      for (const day of days) {
        if (availability[day] && availability[day].length > 0) {
          await barberAPI.updateAvailability(barber._id, {
            day,
            slots: availability[day],
          });
        }
      }

      // Refresh barber data
      await fetchBarberData();
      setAvailabilityMessage({
        type: "success",
        text: "Availability updated successfully!",
      });
      setTimeout(() => setAvailabilityMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      console.error("Failed to update availability:", error);
      setAvailabilityMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update availability",
      });
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!barber?._id) {
      setSettingsMessage({ type: "error", text: "Barber profile not found" });
      return;
    }

    setSavingSettings(true);
    setSettingsMessage({ type: "", text: "" });

    try {
      const specialization = barberForm.specialization
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      await Promise.all([
        barberAPI.updateProfile(barber._id, {
          specialization,
          experience: barberForm.experience,
          bio: barberForm.bio,
          profileImage: barberForm.profileImage,
        }),
        updateProfile({
          fullName: profileForm.fullName,
          phone: profileForm.phone,
        }),
      ]);

      await fetchBarberData();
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

  const navItems = [
    { icon: <Home />, label: "Home", value: "home" },
    { icon: <CalendarToday />, label: "Appointments", value: "appointments" },
    { icon: <AccessTime />, label: "Availability", value: "availability" },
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
            💈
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

  const todayAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.appointmentDate);
    const today = new Date();
    return (
      aptDate.toDateString() === today.toDateString() &&
      (apt.status === "pending" || apt.status === "confirmed")
    );
  });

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
                Barber Dashboard
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {activeView === "home"
                  ? "Home"
                  : activeView.charAt(0).toUpperCase() + activeView.slice(1)}
              </Typography>
            </Box>
            <Stack direction="row" spacing={2} alignItems="center">
              <NotificationMenu
                notifications={notifications}
                badgeCount={stats.pending}
                onMarkAsRead={() => {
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
                {user?.fullName?.charAt(0) || "B"}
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
                    label: "Pending",
                    value: stats.pending,
                    icon: <Schedule />,
                    color: "warning",
                  },
                  {
                    label: "Rating",
                    value: stats.rating.toFixed(1),
                    icon: <Star />,
                    color: "warning",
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

              {/* Today's Appointments */}
              <Paper
                sx={{
                  p: 3,
                  bgcolor: "background.paper",
                  border: "1px solid rgba(244, 192, 69, 0.2)",
                }}
              >
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Today's Appointments
                </Typography>
                <Grid container spacing={3}>
                  {todayAppointments.slice(0, 3).map((apt) => (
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
                              {apt.customerId?.fullName || "Customer"}
                            </Typography>
                            <Chip
                              label={apt.status}
                              color={getStatusColor(apt.status)}
                              size="small"
                            />
                          </Box>
                          <Stack spacing={1} sx={{ mb: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                              ⏱️ {apt.timeSlot || "TBD"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              💇 {apt.serviceId?.name || "Service"}
                            </Typography>
                          </Stack>
                          {apt.status === "pending" && (
                            <Button
                              fullWidth
                              variant="contained"
                              onClick={() => handleConfirmAppointment(apt._id)}
                            >
                              Confirm
                            </Button>
                          )}
                          {apt.status === "confirmed" && (
                            <Button
                              fullWidth
                              variant="contained"
                              color="success"
                              onClick={() => handleCompleteAppointment(apt._id)}
                            >
                              Complete
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                  {todayAppointments.length === 0 && (
                    <Grid item xs={12}>
                      <Typography
                        variant="body1"
                        color="text.secondary"
                        textAlign="center"
                        sx={{ py: 4 }}
                      >
                        No appointments for today
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            </>
          )}

          {activeView === "appointments" && (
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
                    <TableCell sx={{ fontWeight: 600, color: "primary.main" }}>
                      Customer
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "primary.main" }}>
                      Date
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "primary.main" }}>
                      Time
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "primary.main" }}>
                      Service
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "primary.main" }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "primary.main" }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {appointments.map((apt) => (
                    <TableRow
                      key={apt._id}
                      sx={{
                        "&:hover": {
                          bgcolor: "rgba(244, 192, 69, 0.05)",
                        },
                      }}
                    >
                      <TableCell>{apt.customerId?.fullName || "N/A"}</TableCell>
                      <TableCell>
                        {new Date(apt.appointmentDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{apt.timeSlot || "N/A"}</TableCell>
                      <TableCell>{apt.serviceId?.name || "N/A"}</TableCell>
                      <TableCell>
                        <Chip
                          label={apt.status}
                          color={getStatusColor(apt.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          {apt.status === "pending" && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="info"
                              onClick={() => handleConfirmAppointment(apt._id)}
                            >
                              Confirm
                            </Button>
                          )}
                          {apt.status === "confirmed" && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="success"
                              onClick={() => handleCompleteAppointment(apt._id)}
                            >
                              Complete
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {appointments.length === 0 && (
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
          )}

          {activeView === "availability" && (
            <Paper
              sx={{
                p: 4,
                bgcolor: "background.paper",
                border: "1px solid rgba(244, 192, 69, 0.2)",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Manage Availability
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Save />}
                  onClick={handleSaveAvailability}
                  disabled={availabilityLoading}
                >
                  {availabilityLoading ? "Saving..." : "Save Changes"}
                </Button>
              </Box>

              {availabilityMessage.text && (
                <Alert
                  severity={availabilityMessage.type}
                  sx={{ mb: 3 }}
                  onClose={() => setAvailabilityMessage({ type: "", text: "" })}
                >
                  {availabilityMessage.text}
                </Alert>
              )}

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Set your working hours for each day of the week. You can add
                multiple time slots per day (e.g., morning and afternoon
                shifts).
              </Typography>

              <Stack spacing={3}>
                {[
                  { key: "monday", label: "Monday" },
                  { key: "tuesday", label: "Tuesday" },
                  { key: "wednesday", label: "Wednesday" },
                  { key: "thursday", label: "Thursday" },
                  { key: "friday", label: "Friday" },
                  { key: "saturday", label: "Saturday" },
                  { key: "sunday", label: "Sunday" },
                ].map((dayInfo, dayIndex) => (
                  <Card
                    key={dayInfo.key}
                    sx={{
                      bgcolor: "rgba(244, 192, 69, 0.05)",
                      border: "1px solid rgba(244, 192, 69, 0.2)",
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 2,
                        }}
                      >
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {dayInfo.label}
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Add />}
                          onClick={() => handleAddTimeSlot(dayInfo.key)}
                        >
                          Add Slot
                        </Button>
                      </Box>

                      {availability[dayInfo.key] &&
                      availability[dayInfo.key].length > 0 ? (
                        <Stack spacing={2}>
                          {availability[dayInfo.key].map((slot, slotIndex) => (
                            <Box
                              key={slotIndex}
                              sx={{
                                display: "flex",
                                gap: 2,
                                alignItems: "center",
                                p: 2,
                                bgcolor: "background.paper",
                                borderRadius: 1,
                                border: "1px solid rgba(244, 192, 69, 0.1)",
                              }}
                            >
                              <TextField
                                label="Start Time"
                                type="time"
                                value={slot.startTime || "09:00"}
                                onChange={(e) =>
                                  handleTimeSlotChange(
                                    dayInfo.key,
                                    slotIndex,
                                    "startTime",
                                    e.target.value,
                                  )
                                }
                                InputLabelProps={{ shrink: true }}
                                sx={{ flex: 1 }}
                              />
                              <Typography variant="body1" sx={{ mx: 1 }}>
                                to
                              </Typography>
                              <TextField
                                label="End Time"
                                type="time"
                                value={slot.endTime || "17:00"}
                                onChange={(e) =>
                                  handleTimeSlotChange(
                                    dayInfo.key,
                                    slotIndex,
                                    "endTime",
                                    e.target.value,
                                  )
                                }
                                InputLabelProps={{ shrink: true }}
                                sx={{ flex: 1 }}
                              />
                              <IconButton
                                color="error"
                                onClick={() =>
                                  handleRemoveTimeSlot(dayInfo.key, slotIndex)
                                }
                                sx={{ ml: 1 }}
                              >
                                <Delete />
                              </IconButton>
                            </Box>
                          ))}
                        </Stack>
                      ) : (
                        <Box
                          sx={{
                            p: 3,
                            textAlign: "center",
                            bgcolor: "rgba(255, 255, 255, 0.05)",
                            borderRadius: 1,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            No time slots set for this day
                          </Typography>
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<Add />}
                            onClick={() => handleAddTimeSlot(dayInfo.key)}
                            sx={{ mt: 1 }}
                          >
                            Add your first slot
                          </Button>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Paper>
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
                {barber && (
                  <>
                    <Grid item xs={12} sm={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 0.5 }}
                      >
                        Specialization
                      </Typography>
                      <Typography variant="h6">
                        {barber.specialization?.join(", ") || "N/A"}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 0.5 }}
                      >
                        Experience
                      </Typography>
                      <Typography variant="h6">
                        {barber.experience} years
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 0.5 }}
                      >
                        Rating
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Rating
                          value={barber.rating || 0}
                          readOnly
                          precision={0.1}
                        />
                        <Typography variant="h6">
                          {barber.rating?.toFixed(1) || "0.0"}
                        </Typography>
                      </Box>
                    </Grid>
                  </>
                )}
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
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Personal Info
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
                  </Stack>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Barber Profile
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      label="Specialization"
                      value={barberForm.specialization}
                      onChange={(event) =>
                        setBarberForm((prev) => ({
                          ...prev,
                          specialization: event.target.value,
                        }))
                      }
                      helperText="Comma-separated (e.g., Haircut, Beard Trim)"
                      fullWidth
                    />
                    <TextField
                      label="Experience (years)"
                      type="number"
                      value={barberForm.experience}
                      onChange={(event) =>
                        setBarberForm((prev) => ({
                          ...prev,
                          experience: Number(event.target.value),
                        }))
                      }
                      fullWidth
                    />
                    <TextField
                      label="Profile Image URL"
                      value={barberForm.profileImage}
                      onChange={(event) =>
                        setBarberForm((prev) => ({
                          ...prev,
                          profileImage: event.target.value,
                        }))
                      }
                      fullWidth
                    />
                    <TextField
                      label="Bio"
                      value={barberForm.bio}
                      onChange={(event) =>
                        setBarberForm((prev) => ({
                          ...prev,
                          bio: event.target.value,
                        }))
                      }
                      fullWidth
                      multiline
                      minRows={3}
                    />
                  </Stack>
                </Grid>
              </Grid>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                <Button
                  variant="contained"
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                >
                  Save Settings
                </Button>
              </Box>
            </Paper>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default BarberDashboard;
