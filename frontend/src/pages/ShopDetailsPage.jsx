import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Rating,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Stack,
} from "@mui/material";
import {
  LocationOn,
  Phone,
  AccessTime,
  Star,
} from "@mui/icons-material";
import {
  barberShopAPI,
  barberAPI,
  serviceAPI,
  reviewAPI,
} from "../services/api";

const ShopDetailsPage = () => {
  const { shopId } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState(null);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchShopDetails();
  }, [shopId]);

  const fetchShopDetails = async () => {
    try {
      const [shopRes, barbersRes, servicesRes, reviewsRes] = await Promise.all([
        barberShopAPI.getShopById(shopId),
        barberAPI.getBarbersByShop(shopId),
        serviceAPI.getServicesByShop(shopId),
        reviewAPI.getShopReviews(shopId),
      ]);

      setShop(shopRes.data.data);
      setBarbers(barbersRes.data.data);
      setServices(servicesRes.data.data);
      setReviews(reviewsRes.data.data);
    } catch (error) {
      console.error("Failed to fetch shop details:", error);
      setError("Failed to load shop details");
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = (barberId) => {
    navigate(`/book-appointment/${shopId}/${barberId}`);
  };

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

  if (error || !shop) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error || "Shop not found"}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper
        sx={{
          overflow: "hidden",
          bgcolor: "background.paper",
          borderRadius: 3,
        }}
      >
        {/* Shop Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 60%, #0ea5e9 100%)",
            color: "white",
            p: { xs: 3, md: 4 },
          }}
        >
          <Typography variant="h3" sx={{ mb: 1, fontWeight: 700 }}>
            {shop.name}
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, opacity: 0.9 }}>
            {shop.description}
          </Typography>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            flexWrap="wrap"
            sx={{ color: "white" }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Star sx={{ color: "#fbbf24" }} />
              <Typography>
                {shop.rating} ({shop.reviewCount} reviews)
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <LocationOn />
              <Typography>{shop.location?.address}</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Phone />
              <Typography>{shop.phone}</Typography>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ p: { xs: 3, md: 4 } }}>
          {/* Services Section */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
              Services
            </Typography>
            <Grid container spacing={3}>
              {services.map((service) => (
                <Grid item xs={12} sm={6} md={4} key={service._id}>
                  <Card
                    sx={{
                      height: "100%",
                      bgcolor: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.05)",
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                        {service.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        {service.description}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <AccessTime sx={{ fontSize: 18, color: "text.secondary" }} />
                          <Typography variant="body2" color="text.secondary">
                            {service.duration} min
                          </Typography>
                        </Box>
                        <Typography
                          variant="h6"
                          sx={{ color: "success.main", fontWeight: 600 }}
                        >
                          ₹{service.price}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Divider sx={{ my: 4 }} />

          {/* Barbers Section */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
              Barbers
            </Typography>
            <Grid container spacing={3}>
              {barbers.map((barber) => (
                <Grid item xs={12} sm={6} md={4} key={barber._id}>
                  <Card
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      bgcolor: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.05)",
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                        {barber.userId?.fullName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Experience: {barber.experience} years
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Specialization: {barber.specialization?.join(", ") || "N/A"}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                        <Star sx={{ color: "warning.main", fontSize: 20 }} />
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {barber.rating}
                        </Typography>
                      </Box>
                    </CardContent>
                    <Box sx={{ p: 2, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={() => handleBookAppointment(barber._id)}
                        sx={{
                          background: "linear-gradient(135deg, #34d399 0%, #22c55e 100%)",
                          "&:hover": {
                            background: "linear-gradient(135deg, #4ade80 0%, #34d399 100%)",
                          },
                        }}
                      >
                        Book Appointment
                      </Button>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Divider sx={{ my: 4 }} />

          {/* Reviews Section */}
          <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
              Reviews
            </Typography>
            <Stack spacing={2}>
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <Card
                    key={review._id}
                    sx={{
                      bgcolor: "rgba(255, 255, 255, 0.04)",
                      borderLeft: "4px solid",
                      borderColor: "warning.main",
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {review.customerId?.fullName || "Anonymous"}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Rating value={review.rating} readOnly size="small" />
                        </Box>
                      </Box>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                        {review.comment}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </Typography>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ py: 4 }}>
                  No reviews yet
                </Typography>
              )}
            </Stack>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default ShopDetailsPage;
