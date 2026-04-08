import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Avatar,
  Rating,
  Stack,
  useTheme,
  useMediaQuery,
  Divider,
  Paper,
  TextField,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import {
  Star,
  LocationOn,
  Phone,
  CheckCircle,
  AccessTime,
} from "@mui/icons-material";
import { barberShopAPI, serviceAPI } from "../services/api";
import ShopCard from "../components/ShopCard";

const HomePage = () => {
  const [shops, setShops] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categoryOptions, setCategoryOptions] = useState([]);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const signatureServices = [
    {
      title: "Precision Cuts",
      desc: "Tailored haircuts with razor-sharp detailing and modern fades.",
      badge: "45 min",
    },
    {
      title: "Beard Sculpting",
      desc: "Hot-towel prep, clean lines, and premium beard conditioning.",
      badge: "30 min",
    },
    {
      title: "Hot Towel Shave",
      desc: "Classic straight-razor ritual with soothing aromatics.",
      badge: "40 min",
    },
  ];

  const servicesPricing = [
    {
      name: "Haircut",
      price: "Rs 1,000/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache shaving",
    },
    {
      name: "Haire For Longest Cut",
      price: "Rs 1,250/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache",
    },
    {
      name: "Haire Black Unlimited",
      price: "Rs 1,850/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache, Face, Waxing, and clean Massage",
    },
    {
      name: "Haire Coloring",
      price: "Rs 2,500/person",
      desc: "Hair coloring, washing using shampoo",
    },
    {
      name: "Kids Haire cuts (Under 10 Years)",
      price: "Rs 1,500/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache, Maintenance",
    },
    {
      name: "Stylish Haire Remodeling",
      price: "Rs 3,100/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache, Maintenance",
    },
    {
      name: "Sweet Combo- Cute",
      price: "Rs 3,700/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache, Maintenance",
    },
    {
      name: "High-Top fade",
      price: "Rs 2,200/person",
      desc: "Shampooing, hair cutting, haircutting, Mustache, Maintenance",
    },
  ];

  const customerReviews = [
    {
      name: "SMITH JHON-DOE",
      role: "Happy Customer",
      rating: 5,
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit",
    },
    {
      name: "ROBERT A. DAVID",
      role: "Happy Customer",
      rating: 5,
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit",
    },
    {
      name: "MARIA LEWIS",
      role: "Happy Customer",
      rating: 5,
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum dolor sit",
    },
  ];

  const locations = [
    {
      city: "Kathmandu",
      address:
        "Thamel Marg, Ward No. 26, Kathmandu Metropolitan City, Bagmati Province, Nepal",
      phone: "+977 01-4123456",
    },
    {
      city: "Pokhara",
      address:
        "Lakeside Marg, Ward No. 6, Pokhara Metropolitan City, Gandaki Province, Nepal",
      phone: "+977 061-234567",
    },
  ];

  const processSteps = [
    {
      title: "Consult",
      text: "Understand your style, lifestyle, and hair profile.",
    },
    {
      title: "Craft",
      text: "Execute with precision tools, premium products, and steady hands.",
    },
    {
      title: "Refine",
      text: "Detailing, finish, and styling guidance you can replicate at home.",
    },
  ];

  useEffect(() => {
    fetchShops();
  }, [searchCity, selectedCategory]);

  useEffect(() => {
    fetchAllServices();
  }, []);

  const fetchShops = async () => {
    setLoading(true);
    try {
      const params = {
        ...(searchCity ? { city: searchCity } : {}),
        ...(selectedCategory ? { category: selectedCategory } : {}),
      };
      const response = await barberShopAPI.getAllShops(params);
      setShops(response.data.data);
    } catch (error) {
      console.error("Failed to fetch shops:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllServices = async () => {
    try {
      // Fetch services from all shops
      const shopsResponse = await barberShopAPI.getAllShops({});
      const allShops = shopsResponse.data.data || [];

      // Fetch services from each shop
      const servicesPromises = allShops.map(async (shop) => {
        try {
          const servicesResponse = await serviceAPI.getServicesByShop(shop._id);
          return servicesResponse.data.data || [];
        } catch (error) {
          console.error(
            `Failed to fetch services for shop ${shop._id}:`,
            error,
          );
          return [];
        }
      });

      const servicesArrays = await Promise.all(servicesPromises);
      const allServices = servicesArrays.flat();

      // Remove duplicates based on name and price, keep unique services
      const uniqueServices = allServices.reduce((acc, service) => {
        const key = `${service.name}-${service.price}`;
        if (!acc.find((s) => `${s.name}-${s.price}` === key)) {
          acc.push(service);
        }
        return acc;
      }, []);

      setServices(uniqueServices);

      const categories = Array.from(
        new Set(
          uniqueServices
            .map((service) => service.category)
            .filter((category) => category && category.trim().length > 0),
        ),
      );
      setCategoryOptions(categories);
    } catch (error) {
      console.error("Failed to fetch services:", error);
    }
  };

  const handleSelectShop = (shopId) => {
    navigate(`/shop/${shopId}`);
  };

  const handleBookHero = () => {
    if (shops.length > 0) {
      navigate(`/shop/${shops[0]._id}`);
    } else {
      navigate("/signup");
    }
  };

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      {/* Hero Section */}
      <Box
        id="hero"
        sx={{
          position: "relative",
          background: `radial-gradient(circle at 20% 20%, rgba(244, 192, 69, 0.08), transparent 26%),
            radial-gradient(circle at 80% 0%, rgba(255, 255, 255, 0.06), transparent 20%),
            #0a0b10`,
          py: { xs: 4, md: 8 },
          px: { xs: 2, md: 4 },
          borderRadius: { xs: 2, md: 4 },
          mb: 4,
          overflow: "hidden",
        }}
      >
        <Container maxWidth="xl">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Chip
                  label="Established 1995 · Master Barbers"
                  sx={{
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    fontWeight: 700,
                    mb: 2,
                  }}
                />
                <Typography
                  variant="h1"
                  sx={{
                    mb: 2,
                    "& span": {
                      color: "primary.main",
                      fontFamily: '"Playfair Display", serif',
                    },
                  }}
                >
                  Real Cuts by Real <span>Professionals</span>
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: "text.secondary", mb: 3, maxWidth: 620 }}
                >
                  Experience timeless grooming in Nepal's premium barbershop
                  where tradition meets modern excellence.
                </Typography>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  mb={3}
                >
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleBookHero}
                  >
                    Book Appointment
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate("/login")}
                  >
                    Join Now
                  </Button>
                </Stack>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  flexWrap="wrap"
                >
                  {[
                    "Trusted by 2K+ Clients",
                    "Since 1995",
                    "Premium Products",
                  ].map((badge) => (
                    <Chip
                      key={badge}
                      label={badge}
                      sx={{
                        bgcolor: "rgba(255, 255, 255, 0.06)",
                        color: "text.primary",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                      }}
                    />
                  ))}
                </Stack>
              </motion.div>
            </Grid>
            <Grid item xs={12} md={6}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <Box
                  sx={{
                    height: { xs: 240, md: 320 },
                    borderRadius: 3,
                    backgroundImage:
                      "url(https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    mb: 2,
                    boxShadow: 6,
                  }}
                />
                <Grid container spacing={2}>
                  {[
                    {
                      text: "Elite grooming experience. The barbers know exactly what you need.",
                      author: "Business Client",
                    },
                    {
                      text: "Precision, style, and great vibes every single visit.",
                      author: "Regular Member",
                    },
                  ].map((testimonial, idx) => (
                    <Grid item xs={12} sm={6} key={idx}>
                      <Card
                        sx={{
                          bgcolor: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.06)",
                        }}
                      >
                        <CardContent>
                          <Rating
                            value={5}
                            readOnly
                            size="small"
                            sx={{ mb: 1 }}
                          />
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            "{testimonial.text}"
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            — {testimonial.author}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </motion.div>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Barbershops Section */}
      <Box sx={{ mb: { xs: 4, md: 6 } }}>
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 3,
              mb: 4,
            }}
          >
            <Box>
              <Chip
                label="Discover"
                sx={{
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  fontWeight: 700,
                  mb: 2,
                }}
              />
              <Typography variant="h2" sx={{ mb: 1 }}>
                Top-rated barbershops
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Filter by city and category. Highest-rated in your category
                rises to the top.
              </Typography>
            </Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              <TextField
                label="City"
                value={searchCity}
                onChange={(event) => setSearchCity(event.target.value)}
                size="small"
                sx={{ minWidth: { xs: "100%", sm: 200 } }}
              />
              <TextField
                label="Category"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                size="small"
                select
                sx={{ minWidth: { xs: "100%", sm: 220 } }}
              >
                <MenuItem value="">
                  <em>All categories</em>
                </MenuItem>
                {categoryOptions.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="outlined"
                onClick={() => {
                  setSearchCity("");
                  setSelectedCategory("");
                }}
              >
                Clear
              </Button>
            </Stack>
          </Box>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              {shops.length === 0 ? (
                <Grid item xs={12}>
                  <Paper sx={{ p: 4, textAlign: "center" }}>
                    <Typography variant="body1" color="text.secondary">
                      No barbershops match your filters yet.
                    </Typography>
                  </Paper>
                </Grid>
              ) : (
                shops.map((shop) => (
                  <Grid item xs={12} sm={6} md={4} key={shop._id}>
                    <ShopCard shop={shop} onSelect={handleSelectShop} />
                  </Grid>
                ))
              )}
            </Grid>
          )}
        </Container>
      </Box>

      <Container maxWidth="xl">
        {/* Story Section */}
        <Box
          id="story"
          sx={{
            mb: { xs: 4, md: 6 },
            scrollMarginTop: "80px",
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  height: { xs: 200, md: 260 },
                  borderRadius: 3,
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  boxShadow: 6,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Chip
                label="Our Story"
                sx={{
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  fontWeight: 700,
                  mb: 2,
                }}
              />
              <Typography variant="h2" sx={{ mb: 2 }}>
                Crafted in Tradition, Refined for Today
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "text.secondary", mb: 3 }}
              >
                Founded in 1995, Barber Elite blends classic techniques with
                modern style. Our master barbers deliver meticulous fades,
                shaves, and beard designs tailored to you.
              </Typography>
              <Grid container spacing={2}>
                {[
                  { value: "25+", label: "Years of Craft" },
                  { value: "2K+", label: "Happy Clients" },
                  { value: "4.9★", label: "Average Rating" },
                ].map((stat, idx) => (
                  <Grid item xs={4} key={idx}>
                    <Typography
                      variant="h4"
                      sx={{ color: "primary.main", fontWeight: 700 }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.label}
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Box>

        {/* Content Blocks */}
        {[
          {
            reverse: true,
            title: (
              <>
                We always provide{" "}
                <span style={{ color: theme.palette.primary.main }}>
                  sincere service
                </span>{" "}
                from the heart just for you
              </>
            ),
            content: (
              <Stack spacing={2}>
                {[
                  "Lorem Ipsum has been the industry's standard dummy text ever",
                  "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s",
                  "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s",
                  "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s",
                ].map((text, idx) => (
                  <Box
                    key={idx}
                    sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}
                  >
                    <CheckCircle sx={{ color: "primary.main", mt: 0.5 }} />
                    <Typography variant="body1" color="text.secondary">
                      {text}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ),
            image:
              "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80",
          },
          {
            reverse: false,
            title: (
              <>
                We can present all kinds of{" "}
                <span style={{ color: theme.palette.primary.main }}>
                  man hairstyles
                </span>{" "}
                well and elegantly
              </>
            ),
            content: (
              <>
                <Typography variant="body1" color="text.secondary" paragraph>
                  Lorem Ipsum is simply dummy text of the printing and
                  typesetting industry. Lorem Ipsum has been the industry's
                  standard dummy text ever since the 1500s, when an unknown
                  printer took a galley of type and scrambled it to make a type
                  specimen book.
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  It has survived not only five centuries, but also the leap
                  into electronic typesetting, remaining essentially unchanged.
                  It was popularised in the 1960s with the release of Letraset
                  sheets containing Lorem Ipsum passages.
                </Typography>
              </>
            ),
            image:
              "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80",
          },
        ].map((block, idx) => (
          <Box key={idx} sx={{ mb: { xs: 4, md: 6 } }}>
            <Grid
              container
              spacing={4}
              alignItems="center"
              direction={block.reverse && !isMobile ? "row-reverse" : "row"}
            >
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    height: { xs: 240, md: 320 },
                    borderRadius: 3,
                    backgroundImage: `url(${block.image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    boxShadow: 6,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h2" sx={{ mb: 2 }}>
                  {block.title}
                </Typography>
                {block.content}
              </Grid>
            </Grid>
          </Box>
        ))}

        {/* Services Section */}
        <Box
          id="services"
          sx={{
            bgcolor: "background.paper",
            borderRadius: 3,
            p: { xs: 3, md: 4 },
            mb: { xs: 4, md: 6 },
            border: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <Box sx={{ mb: 4 }}>
            <Chip
              label="Signature Services"
              sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 700,
                mb: 2,
              }}
            />
            <Typography variant="h2" sx={{ mb: 3 }}>
              Tailored grooming, premium finish
            </Typography>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 4 }}
            >
              {processSteps.map((step) => (
                <Paper
                  key={step.title}
                  sx={{
                    p: 2,
                    bgcolor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.05)",
                    flex: 1,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ color: "primary.main", fontWeight: 700, mb: 1 }}
                  >
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.text}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </Box>
          <Grid container spacing={3}>
            {signatureServices.map((service) => (
              <Grid item xs={12} sm={6} md={4} key={service.title}>
                <Card
                  sx={{
                    height: "100%",
                    bgcolor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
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
                      <Typography variant="h6">{service.title}</Typography>
                      <Chip
                        label={service.badge}
                        size="small"
                        sx={{
                          bgcolor: "rgba(244, 192, 69, 0.16)",
                          color: "primary.main",
                          border: "1px solid rgba(244, 192, 69, 0.35)",
                        }}
                      />
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      {service.desc}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleBookHero}
                      endIcon="→"
                    >
                      Book now
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Pricing Section */}
        <Box
          sx={{
            bgcolor: "background.paper",
            borderRadius: 3,
            p: { xs: 3, md: 4 },
            mb: { xs: 4, md: 6 },
            border: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Chip
              label="Service & Price"
              sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 700,
                mb: 2,
              }}
            />
            <Typography variant="h2" sx={{ mb: 2 }}>
              Best Pricing
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 700, mx: "auto" }}
            >
              Lorem Ipsum is simply dummy text of the printing and typesetting
              industry. Lorem Ipsum has been the industry's standard dummy text
              ever since the 1500s, when an unknown printer took a galley.
            </Typography>
          </Box>
          <Stack spacing={2} sx={{ mb: 4, maxWidth: 900, mx: "auto" }}>
            {(services.length > 0 ? services : servicesPricing).map(
              (service, idx) => {
                const isApiService = service._id;
                return (
                  <Card
                    key={isApiService ? service._id : idx}
                    sx={{
                      bgcolor: "rgba(255, 255, 255, 0.02)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      "&:hover": {
                        bgcolor: "rgba(255, 255, 255, 0.04)",
                        borderColor: "rgba(244, 192, 69, 0.3)",
                        transform: "translateY(-2px)",
                      },
                      transition: "all 0.3s ease",
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexDirection: { xs: "column", sm: "row" },
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography variant="h6" sx={{ mb: 0.5 }}>
                            {service.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {isApiService
                              ? service.description || "Professional service"
                              : service.desc}
                          </Typography>
                          {isApiService && (
                            <Chip
                              label={`${service.duration} min`}
                              size="small"
                              sx={{ mt: 1 }}
                            />
                          )}
                        </Box>
                        <Typography
                          variant="h6"
                          sx={{
                            color: "primary.main",
                            fontWeight: 800,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isApiService ? `Rs ${service.price}` : service.price}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                );
              },
            )}
          </Stack>
          <Box sx={{ textAlign: "center" }}>
            <Button variant="contained" size="large" onClick={handleBookHero}>
              Make an Appointment
            </Button>
          </Box>
        </Box>

        {/* Reviews Section */}
        <Box sx={{ mb: { xs: 4, md: 6 } }}>
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Chip
              label="Testimonials"
              sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 700,
                mb: 2,
              }}
            />
            <Typography variant="h2" sx={{ mb: 2 }}>
              Your review is our best way to grows and develop
            </Typography>
          </Box>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={3}
            sx={{ mb: 4, justifyContent: "center" }}
          >
            {["500 Reviews", "100000 Customers", "5 Certified of Barbers"].map(
              (stat) => (
                <Typography
                  key={stat}
                  variant="h6"
                  sx={{ textAlign: "center" }}
                >
                  <strong>{stat}</strong>
                </Typography>
              ),
            )}
          </Stack>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {customerReviews.map((review, idx) => (
              <Grid item xs={12} md={4} key={idx}>
                <Card
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                    height: "100%",
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: "primary.main",
                          width: 50,
                          height: 50,
                        }}
                      >
                        {review.name[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">{review.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {review.role}
                        </Typography>
                      </Box>
                    </Box>
                    <Rating value={review.rating} readOnly sx={{ mb: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                      {review.text}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: { xs: 2, md: 4 },
              flexWrap: "wrap",
              opacity: 0.7,
            }}
          >
            {[
              "AMAZON",
              "GOOGLE",
              "Spotify",
              "SAMSUNG",
              "NETFLIX",
              "YouTube",
              "FIGMA",
            ].map((logo) => (
              <Typography
                key={logo}
                variant="h6"
                sx={{
                  fontWeight: 800,
                  letterSpacing: 1,
                  color: "text.secondary",
                }}
              >
                {logo}
              </Typography>
            ))}
          </Box>
        </Box>

        {/* Locations Section */}
        <Box sx={{ mb: { xs: 4, md: 6 } }}>
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Chip
              label="Locations"
              sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 700,
                mb: 2,
              }}
            />
            <Typography variant="h2" sx={{ mb: 2 }}>
              Our offices are available in almost parts of world
            </Typography>
          </Box>
          <Grid container spacing={3} sx={{ maxWidth: 900, mx: "auto" }}>
            {locations.map((location, idx) => (
              <Grid item xs={12} md={6} key={idx}>
                <Card
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                    height: "100%",
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="h5"
                      sx={{ color: "primary.main", mb: 2, fontWeight: 600 }}
                    >
                      {location.city}
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                      <LocationOn
                        sx={{ color: "text.secondary", fontSize: 20 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {location.address}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Phone sx={{ color: "text.secondary", fontSize: 20 }} />
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {location.phone}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA Section */}
        <Box
          id="contact"
          sx={{
            bgcolor: "rgba(244, 192, 69, 0.18)",
            borderRadius: 3,
            p: { xs: 3, md: 4 },
            mb: 4,
            border: "1px solid rgba(244, 192, 69, 0.2)",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="h4" sx={{ mb: 1 }}>
              Ready for your best cut yet?
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Reserve your slot now and experience Barber Elite craftsmanship.
            </Typography>
          </Box>
          <Button variant="contained" size="large" onClick={handleBookHero}>
            Book Appointment
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default HomePage;
