import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Avatar,
  Chip,
} from "@mui/material";
import { Person, AccessTime } from "@mui/icons-material";
import { appointmentAPI, serviceAPI, barberAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const BookingPage = () => {
  const { shopId, barberId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [barber, setBarber] = useState(null);
  const [formData, setFormData] = useState({
    serviceId: "",
    appointmentDate: "",
    startTime: "",
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, [shopId, barberId]);

  const fetchData = async () => {
    try {
      const [servicesRes, barberRes] = await Promise.all([
        serviceAPI.getServicesByShop(shopId),
        barberAPI.getBarberById(barberId),
      ]);
      setServices(servicesRes.data.data);
      setBarber(barberRes.data.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setError("Failed to load booking details");
    }
  };

  const handleDateChange = async (e) => {
    const date = e.target.value;
    setFormData((prev) => ({
      ...prev,
      appointmentDate: date,
      startTime: "",
    }));

    if (date) {
      try {
        const response = await appointmentAPI.getAvailableSlots({
          barberId,
          appointmentDate: date,
        });
        setAvailableSlots(response.data.data);
      } catch (error) {
        console.error("Failed to fetch slots:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.serviceId || !formData.appointmentDate || !formData.startTime) {
      setError("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      await appointmentAPI.createAppointment({
        barberShopId: shopId,
        barberId,
        serviceId: formData.serviceId,
        appointmentDate: formData.appointmentDate,
        startTime: formData.startTime,
      });

      navigate("/appointments");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" sx={{ mb: 4, fontWeight: 700 }}>
        Book Appointment
      </Typography>

      {barber && (
        <Card sx={{ mb: 4, bgcolor: "rgba(255, 255, 255, 0.05)" }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: "primary.main",
                  fontSize: "1.5rem",
                }}
              >
                {barber.userId?.fullName?.[0] || "B"}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {barber.userId?.fullName || "Barber"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Experience: {barber.experience} years
                </Typography>
                {barber.specialization && (
                  <Box sx={{ mt: 1, display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                    {barber.specialization.map((spec, idx) => (
                      <Chip key={idx} label={spec} size="small" />
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: { xs: 3, md: 4 } }}>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            select
            label="Service"
            value={formData.serviceId}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, serviceId: e.target.value }))
            }
            sx={{ mb: 3 }}
            required
          >
            <MenuItem value="">
              <em>Select a service</em>
            </MenuItem>
            {services.map((service) => (
              <MenuItem key={service._id} value={service._id}>
                {service.name} - ₹{service.price} ({service.duration} min)
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Appointment Date"
            type="date"
            value={formData.appointmentDate}
            onChange={handleDateChange}
            InputLabelProps={{
              shrink: true,
            }}
            inputProps={{
              min: new Date().toISOString().split("T")[0],
            }}
            sx={{ mb: 3 }}
            required
          />

          <TextField
            fullWidth
            select
            label="Time Slot"
            value={formData.startTime}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, startTime: e.target.value }))
            }
            disabled={!formData.appointmentDate || availableSlots.length === 0}
            sx={{ mb: 3 }}
            required
          >
            <MenuItem value="">
              <em>Select a time</em>
            </MenuItem>
            {availableSlots.map((slot) => (
              <MenuItem key={slot.startTime} value={slot.startTime}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <AccessTime sx={{ fontSize: 18 }} />
                  {slot.startTime} - {slot.endTime}
                </Box>
              </MenuItem>
            ))}
          </TextField>

          {availableSlots.length === 0 && formData.appointmentDate && (
            <Alert severity="info" sx={{ mb: 3 }}>
              No available slots for this date. Please select another date.
            </Alert>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading || !formData.serviceId || !formData.appointmentDate || !formData.startTime}
            sx={{
              background: "linear-gradient(135deg, #34d399 0%, #22c55e 100%)",
              "&:hover": {
                background: "linear-gradient(135deg, #4ade80 0%, #34d399 100%)",
              },
            }}
          >
            {loading ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CircularProgress size={20} color="inherit" />
                Booking...
              </Box>
            ) : (
              "Book Appointment"
            )}
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default BookingPage;
