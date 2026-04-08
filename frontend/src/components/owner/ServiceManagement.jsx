import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  Stack,
  Chip,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Fade,
} from "@mui/material";
import AnimatedDialog from "../common/AnimatedDialog";
import {
  Add,
  Edit,
  Delete,
  AttachMoney,
  AccessTime,
} from "@mui/icons-material";
import { serviceAPI } from "../../services/api";

const ServiceManagement = ({ shopId }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'grid'

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    duration: 30,
    price: 0,
    image: "",
  });

  useEffect(() => {
    if (shopId) {
      fetchServices();
    }
  }, [shopId]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await serviceAPI.getServicesByShop(shopId);
      if (response.data.success) {
        setServices(response.data.data);
      }
    } catch (error) {
      setError("Failed to fetch services");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name || "",
        description: service.description || "",
        category: service.category || "",
        duration: service.duration || 30,
        price: service.price || 0,
        image: service.image || "",
      });
    } else {
      setEditingService(null);
      setFormData({
        name: "",
        description: "",
        category: "",
        duration: 30,
        price: 0,
        image: "",
      });
    }
    setOpenDialog(true);
    setError("");
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingService(null);
    setFormData({
      name: "",
      description: "",
      category: "",
      duration: 30,
      price: 0,
      image: "",
    });
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "duration" || name === "price" ? Number(value) : value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setError("");
      setSuccess("");

      if (!formData.name || !formData.price) {
        setError("Please fill in all required fields");
        return;
      }

      if (editingService) {
        await serviceAPI.updateService(editingService._id, formData);
        setSuccess("Service updated successfully");
      } else {
        await serviceAPI.createService({
          ...formData,
          barberShopId: shopId,
        });
        setSuccess("Service created successfully");
      }

      handleCloseDialog();
      fetchServices();
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to save service");
      console.error(error);
    }
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    try {
      await serviceAPI.deleteService(serviceId);
      setSuccess("Service deleted successfully");
      fetchServices();
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete service");
    }
  };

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
          Service Management
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant={viewMode === "table" ? "outlined" : "text"}
            onClick={() => setViewMode("table")}
          >
            Table
          </Button>
          <Button
            variant={viewMode === "grid" ? "outlined" : "text"}
            onClick={() => setViewMode("grid")}
          >
            Grid
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
            sx={{
              borderRadius: "12px",
              px: 3,
              py: 1.5,
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg, #f4c045 0%, #d6a11c 100%)",
              boxShadow: "0 8px 24px rgba(244, 192, 69, 0.4)",
              transition: "all 0.3s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #f5c966 0%, #e0b02a 100%)",
                boxShadow: "0 12px 32px rgba(244, 192, 69, 0.5)",
                transform: "translateY(-2px)",
              },
            }}
          >
            Add Service
          </Button>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      {viewMode === "table" ? (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: "16px",
            overflow: "hidden",
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(15, 23, 42, 0.85))",
            border: "1px solid rgba(255, 255, 255, 0.05)",
            boxShadow: "0 18px 40px rgba(0, 0, 0, 0.35)",
          }}
        >
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  background:
                    "linear-gradient(135deg, rgba(244, 192, 69, 0.1) 0%, rgba(244, 192, 69, 0.05) 100%)",
                  "& .MuiTableCell-head": {
                    fontWeight: 700,
                    color: "#f4c045",
                    borderBottom: "2px solid rgba(244, 192, 69, 0.2)",
                  },
                }}
              >
                <TableCell>Service Name</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Price</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {services.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary" sx={{ py: 4 }}>
                      No services found. Add your first service to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                services.map((service, index) => (
                  <TableRow
                    key={service._id}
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
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {service.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          maxWidth: 300,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {service.description || "No description"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={service.category || "General"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<AccessTime />}
                        label={`${service.duration} min`}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<AttachMoney />}
                        label={`Rs ${service.price}`}
                        size="small"
                        color="primary"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={1}
                        justifyContent="flex-end"
                      >
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(service)}
                          sx={{
                            color: "primary.main",
                            "&:hover": {
                              background: "rgba(244, 192, 69, 0.15)",
                              transform: "scale(1.1)",
                            },
                            transition: "all 0.2s ease",
                          }}
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(service._id)}
                          sx={{
                            color: "error.main",
                            "&:hover": {
                              background: "rgba(255, 107, 107, 0.15)",
                              transform: "scale(1.1)",
                            },
                            transition: "all 0.2s ease",
                          }}
                        >
                          <Delete />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Grid container spacing={3}>
          {services.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 4, textAlign: "center" }}>
                <Typography color="text.secondary">
                  No services found. Add your first service to get started.
                </Typography>
              </Paper>
            </Grid>
          ) : (
            services.map((service, index) => (
              <Grid item xs={12} sm={6} md={4} key={service._id}>
                <Card
                  sx={{
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    animation: `fadeInUp 0.4s ease ${index * 0.1}s both`,
                    "@keyframes fadeInUp": {
                      from: {
                        opacity: 0,
                        transform: "translateY(20px)",
                      },
                      to: {
                        opacity: 1,
                        transform: "translateY(0)",
                      },
                    },
                    "&:hover": {
                      transform: "translateY(-8px) scale(1.02)",
                      boxShadow: "0 24px 60px rgba(244, 192, 69, 0.35)",
                    },
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 2,
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {service.name}
                      </Typography>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(service)}
                          color="primary"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(service._id)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2, minHeight: 40 }}
                    >
                      {service.description || "No description"}
                    </Typography>
                    <Chip
                      label={service.category || "General"}
                      size="small"
                      variant="outlined"
                      sx={{ mb: 2, alignSelf: "flex-start" }}
                    />
                    <Stack direction="row" spacing={2}>
                      <Chip
                        icon={<AccessTime />}
                        label={`${service.duration} min`}
                        size="small"
                      />
                      <Chip
                        icon={<AttachMoney />}
                        label={`Rs ${service.price}`}
                        size="small"
                        color="primary"
                      />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      <AnimatedDialog
        open={openDialog}
        onClose={handleCloseDialog}
        title={editingService ? "Edit Service" : "Add New Service"}
        actions={
          <>
            <Button
              onClick={handleCloseDialog}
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
              onClick={handleSubmit}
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
                  background:
                    "linear-gradient(135deg, #f5c966 0%, #e0b02a 100%)",
                  boxShadow: "0 12px 32px rgba(244, 192, 69, 0.5)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              {editingService ? "Update Service" : "Add Service"}
            </Button>
          </>
        }
      >
        <Stack spacing={3}>
          <TextField
            label="Service Name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            fullWidth
            required
          />
          <TextField
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            fullWidth
            multiline
            rows={3}
          />
          <TextField
            label="Category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            fullWidth
            helperText="Examples: Haircut, Beard, Shave"
          />
          <Stack direction="row" spacing={2}>
            <TextField
              label="Duration (minutes)"
              name="duration"
              type="number"
              value={formData.duration}
              onChange={handleInputChange}
              fullWidth
              required
              inputProps={{ min: 1 }}
            />
            <TextField
              label="Price (Rs)"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleInputChange}
              fullWidth
              required
              inputProps={{ min: 0 }}
            />
          </Stack>
          <TextField
            label="Image URL (optional)"
            name="image"
            value={formData.image}
            onChange={handleInputChange}
            fullWidth
            helperText="Enter a URL for the service image"
          />
        </Stack>
      </AnimatedDialog>
    </Box>
  );
};

export default ServiceManagement;
