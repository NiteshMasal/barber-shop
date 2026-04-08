import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  Button,
  Stack,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
} from "@mui/material";
import AnimatedDialog from "../common/AnimatedDialog";
import {
  Person,
  CalendarToday,
  AccessTime,
  AttachMoney,
} from "@mui/icons-material";
import { appointmentAPI } from "../../services/api";

const AppointmentsView = ({ shopId }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    if (shopId) {
      fetchAppointments();
    }
  }, [shopId]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await appointmentAPI.getShopAppointments(shopId);
      if (response.data.success) {
        setAppointments(response.data.data);
      }
    } catch (error) {
      setError("Failed to fetch appointments");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (appointment) => {
    setSelectedAppointment(appointment);
    setNewStatus(appointment.status);
    setOpenStatusDialog(true);
  };

  const handleUpdateStatus = async () => {
    try {
      await appointmentAPI.updateStatus(selectedAppointment._id, {
        status: newStatus,
      });
      setOpenStatusDialog(false);
      fetchAppointments();
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to update appointment status"
      );
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "warning";
      case "confirmed":
        return "info";
      case "completed":
        return "success";
      case "cancelled":
        return "error";
      default:
        return "default";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (statusFilter === "all") return true;
    return apt.status === statusFilter;
  });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Appointments
        </Typography>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Filter by Status</InputLabel>
          <Select
            value={statusFilter}
            label="Filter by Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="confirmed">Confirmed</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="cancelled">Cancelled</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: "16px",
          overflow: "hidden",
          background: "linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(15, 23, 42, 0.85))",
          border: "1px solid rgba(255, 255, 255, 0.05)",
          boxShadow: "0 18px 40px rgba(0, 0, 0, 0.35)",
        }}
      >
        <Table>
          <TableHead>
            <TableRow
              sx={{
                background: "linear-gradient(135deg, rgba(244, 192, 69, 0.1) 0%, rgba(244, 192, 69, 0.05) 100%)",
                "& .MuiTableCell-head": {
                  fontWeight: 700,
                  color: "#f4c045",
                  borderBottom: "2px solid rgba(244, 192, 69, 0.2)",
                },
              }}
            >
              <TableCell>Customer</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Barber</TableCell>
              <TableCell>Date & Time</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAppointments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="text.secondary" sx={{ py: 4 }}>
                    No appointments found.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredAppointments.map((appointment, index) => (
                <TableRow
                  key={appointment._id}
                  sx={{
                    transition: "all 0.3s ease",
                    "&:hover": {
                      background: "rgba(244, 192, 69, 0.05)",
                      transform: "scale(1.01)",
                    },
                    animation: `fadeIn 0.3s ease ${index * 0.05}s both`,
                    "@keyframes fadeIn": {
                      from: {
                        opacity: 0,
                        transform: "translateY(10px)",
                      },
                      to: {
                        opacity: 1,
                        transform: "translateY(0)",
                      },
                    },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar>
                        {appointment.customerId?.fullName?.charAt(0) || (
                          <Person />
                        )}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {appointment.customerId?.fullName || "N/A"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {appointment.customerId?.email || ""}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {appointment.serviceId?.name || "N/A"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {appointment.serviceId?.duration || 0} min
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {appointment.barberId?.userId?.fullName || "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CalendarToday fontSize="small" color="action" />
                      <Typography variant="body2">
                        {formatDate(appointment.appointmentDate)}
                      </Typography>
                    </Stack>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      sx={{ mt: 0.5 }}
                    >
                      <AccessTime fontSize="small" color="action" />
                      <Typography variant="body2">
                        {appointment.startTime} - {appointment.endTime}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <AttachMoney fontSize="small" />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Rs {appointment.amount || 0}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={appointment.status}
                      color={getStatusColor(appointment.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleStatusChange(appointment)}
                      sx={{
                        borderRadius: "8px",
                        textTransform: "none",
                        fontWeight: 600,
                        transition: "all 0.2s ease",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 4px 12px rgba(244, 192, 69, 0.3)",
                        },
                      }}
                    >
                      Update Status
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <AnimatedDialog
        open={openStatusDialog}
        onClose={() => setOpenStatusDialog(false)}
        title="Update Appointment Status"
        actions={
          <>
            <Button
              onClick={() => setOpenStatusDialog(false)}
              variant="outlined"
              sx={{
                borderRadius: "12px",
                px: 3,
                py: 1,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateStatus}
              variant="contained"
              sx={{
                borderRadius: "12px",
                px: 4,
                py: 1,
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(135deg, #f4c045 0%, #d6a11c 100%)",
                boxShadow: "0 8px 24px rgba(244, 192, 69, 0.4)",
                "&:hover": {
                  background: "linear-gradient(135deg, #f5c966 0%, #e0b02a 100%)",
                  boxShadow: "0 12px 32px rgba(244, 192, 69, 0.5)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              Update Status
            </Button>
          </>
        }
      >
        <Stack spacing={3}>
          <Box
            sx={{
              p: 2,
              borderRadius: "12px",
              background: "rgba(244, 192, 69, 0.05)",
              border: "1px solid rgba(244, 192, 69, 0.15)",
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Customer
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {selectedAppointment?.customerId?.fullName}
            </Typography>
          </Box>
          <Box
            sx={{
              p: 2,
              borderRadius: "12px",
              background: "rgba(244, 192, 69, 0.05)",
              border: "1px solid rgba(244, 192, 69, 0.15)",
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Service
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {selectedAppointment?.serviceId?.name}
            </Typography>
          </Box>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={newStatus}
              label="Status"
              onChange={(e) => setNewStatus(e.target.value)}
              sx={{
                borderRadius: "12px",
              }}
            >
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="confirmed">Confirmed</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </AnimatedDialog>
    </Box>
  );
};

export default AppointmentsView;
