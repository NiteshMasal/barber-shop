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
  Avatar,
  Alert,
  CircularProgress,
  MenuItem,
  Fade,
} from "@mui/material";
import AnimatedDialog from "../common/AnimatedDialog";
import {
  Add,
  Edit,
  Delete,
  Person,
  ContentCopy,
  Visibility,
  VisibilityOff,
  LockReset,
} from "@mui/icons-material";
import { barberAPI, authAPI } from "../../services/api";

const WorkerManagement = ({ shopId }) => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [users, setUsers] = useState([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [newWorkerEmail, setNewWorkerEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [passwordDialogTitle, setPasswordDialogTitle] = useState("Worker Account Created");

  const [formData, setFormData] = useState({
    userId: "",
    email: "",
    fullName: "",
    phone: "",
    specialization: [],
    experience: 0,
  });

  useEffect(() => {
    if (shopId) {
      fetchWorkers();
    }
  }, [shopId]);

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      const response = await barberAPI.getBarbersByShop(shopId);
      if (response.data.success) {
        setWorkers(response.data.data);
      }
    } catch (error) {
      setError("Failed to fetch workers");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async () => {
    try {
      // Note: This assumes there's a user search endpoint
      // If not available, we'll need to create one or use a different approach
      const response = await authAPI.getCurrentUser();
      // For now, we'll create a user when adding a barber
    } catch (error) {
      console.error("User search not available");
    }
  };

  const handleOpenDialog = (worker = null) => {
    if (worker) {
      setEditingWorker(worker);
      setFormData({
        userId: worker.userId?._id || "",
        email: worker.userId?.email || "",
        fullName: worker.userId?.fullName || "",
        phone: worker.userId?.phone || "",
        specialization: worker.specialization || [],
        experience: worker.experience || 0,
      });
    } else {
      setEditingWorker(null);
      setFormData({
        userId: "",
        email: "",
        fullName: "",
        phone: "",
        specialization: [],
        experience: 0,
      });
    }
    setOpenDialog(true);
    setError("");
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingWorker(null);
    setFormData({
      userId: "",
      email: "",
      fullName: "",
      phone: "",
      specialization: [],
      experience: 0,
    });
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSpecializationChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      specialization: typeof value === "string" ? value.split(",") : value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setError("");
      setSuccess("");

      if (!formData.email || !formData.fullName || !formData.phone) {
        setError("Please fill in all required fields");
        return;
      }

      if (editingWorker) {
        // Update existing worker
        await barberAPI.updateProfile(editingWorker._id, {
          specialization: formData.specialization,
          experience: formData.experience,
        });
        setSuccess("Worker updated successfully");
      } else {
        // Add new worker
        const response = await barberAPI.addBarber({
          email: formData.email,
          fullName: formData.fullName,
          phone: formData.phone,
          barberShopId: shopId,
          specialization: formData.specialization,
          experience: formData.experience,
        });
        
        // If password was generated (new user created), show it to owner
        if (response.data.data?.password) {
          setGeneratedPassword(response.data.data.password);
          setNewWorkerEmail(formData.email);
          setPasswordDialogTitle("Worker Account Created");
          setShowPasswordDialog(true);
        } else {
          setSuccess("Worker added successfully");
        }
      }

      handleCloseDialog();
      fetchWorkers();
      if (!showPasswordDialog) {
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to save worker"
      );
      console.error(error);
    }
  };

  const handleDelete = async (workerId) => {
    if (!window.confirm("Are you sure you want to remove this worker?")) {
      return;
    }

    try {
      await barberAPI.removeBarber(workerId);
      setSuccess("Worker removed successfully");
      fetchWorkers();
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to remove worker"
      );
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
          Worker Management
        </Typography>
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
          Add Worker
        </Button>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 2,
            borderRadius: "12px",
            animation: "slideIn 0.3s ease",
            "@keyframes slideIn": {
              from: {
                opacity: 0,
                transform: "translateX(-20px)",
              },
              to: {
                opacity: 1,
                transform: "translateX(0)",
              },
            },
          }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{
            mb: 2,
            borderRadius: "12px",
            animation: "slideIn 0.3s ease",
            "@keyframes slideIn": {
              from: {
                opacity: 0,
                transform: "translateX(-20px)",
              },
              to: {
                opacity: 1,
                transform: "translateX(0)",
              },
            },
          }}
          onClose={() => setSuccess("")}
        >
          {success}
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
              <TableCell>Worker</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Password</TableCell>
              <TableCell>Specialization</TableCell>
              <TableCell>Experience</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {workers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="text.secondary" sx={{ py: 4 }}>
                    No workers found. Add your first worker to get started.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              workers.map((worker, index) => {
                const isPasswordVisible = visiblePasswords[worker._id];
                const workerPassword = worker.temporaryPassword || "Not set";
                return (
                  <TableRow
                    key={worker._id}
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
                          {worker.userId?.fullName?.charAt(0) || <Person />}
                        </Avatar>
                        <Typography variant="body2">
                          {worker.userId?.fullName || "N/A"}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{worker.userId?.email || "N/A"}</TableCell>
                    <TableCell>{worker.userId?.phone || "N/A"}</TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          flexWrap: "wrap",
                        }}
                      >
                        {workerPassword === "Not set" ? (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ fontStyle: "italic" }}
                            >
                              Not set
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                try {
                                  setError("");
                                  const response = await barberAPI.resetPassword(worker._id);
                                  if (response.data.success) {
                                    setGeneratedPassword(response.data.data.password);
                                    setNewWorkerEmail(response.data.data.email);
                                    setPasswordDialogTitle("Password Reset Successfully");
                                    setShowPasswordDialog(true);
                                    fetchWorkers();
                                  }
                                } catch (error) {
                                  setError(
                                    error.response?.data?.message ||
                                      "Failed to reset password"
                                  );
                                }
                              }}
                              sx={{
                                color: "warning.main",
                                "&:hover": {
                                  background: "rgba(251, 191, 36, 0.15)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                              }}
                              title="Generate Password"
                            >
                              <LockReset fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                p: 1,
                                borderRadius: "8px",
                                background: "rgba(244, 192, 69, 0.1)",
                                border: "1px solid rgba(244, 192, 69, 0.2)",
                                minWidth: "120px",
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "monospace",
                                  fontWeight: 600,
                                  color: "primary.main",
                                  letterSpacing: "1px",
                                  fontSize: "0.875rem",
                                }}
                              >
                                {isPasswordVisible ? workerPassword : "••••••••••••"}
                              </Typography>
                            </Box>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setVisiblePasswords((prev) => ({
                                  ...prev,
                                  [worker._id]: !prev[worker._id],
                                }));
                              }}
                              sx={{
                                color: "text.secondary",
                                "&:hover": {
                                  color: "primary.main",
                                  background: "rgba(244, 192, 69, 0.15)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                              }}
                              title={isPasswordVisible ? "Hide Password" : "Show Password"}
                            >
                              {isPasswordVisible ? (
                                <VisibilityOff fontSize="small" />
                              ) : (
                                <Visibility fontSize="small" />
                              )}
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(workerPassword);
                                  setSuccess("Password copied to clipboard!");
                                  setTimeout(() => setSuccess(""), 2000);
                                } catch (err) {
                                  setError("Failed to copy password");
                                }
                              }}
                              sx={{
                                color: "primary.main",
                                "&:hover": {
                                  background: "rgba(244, 192, 69, 0.15)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                              }}
                              title="Copy Password"
                            >
                              <ContentCopy fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                try {
                                  setError("");
                                  const response = await barberAPI.resetPassword(worker._id);
                                  if (response.data.success) {
                                    setGeneratedPassword(response.data.data.password);
                                    setNewWorkerEmail(response.data.data.email);
                                    setPasswordDialogTitle("Password Reset Successfully");
                                    setShowPasswordDialog(true);
                                    fetchWorkers();
                                  }
                                } catch (error) {
                                  setError(
                                    error.response?.data?.message ||
                                      "Failed to reset password"
                                  );
                                }
                              }}
                              sx={{
                                color: "warning.main",
                                "&:hover": {
                                  background: "rgba(251, 191, 36, 0.15)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                              }}
                              title="Reset Password"
                            >
                              <LockReset fontSize="small" />
                            </IconButton>
                          </>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} flexWrap="wrap">
                        {worker.specialization?.map((spec, idx) => (
                          <Chip
                            key={idx}
                            label={spec}
                            size="small"
                            sx={{ mb: 0.5 }}
                          />
                        ))}
                      </Stack>
                    </TableCell>
                    <TableCell>{worker.experience || 0} years</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(worker)}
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
                          onClick={() => handleDelete(worker._id)}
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
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <AnimatedDialog
        open={openDialog}
        onClose={handleCloseDialog}
        title={editingWorker ? "Edit Worker" : "Add New Worker"}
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
                  background: "linear-gradient(135deg, #f5c966 0%, #e0b02a 100%)",
                  boxShadow: "0 12px 32px rgba(244, 192, 69, 0.5)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              {editingWorker ? "Update Worker" : "Add Worker"}
            </Button>
          </>
        }
      >
        <Stack spacing={3}>
          {!editingWorker && (
            <Fade in={!editingWorker} timeout={300}>
              <Stack spacing={2}>
                <TextField
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  helperText="Enter the email of the user to add as a worker"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      "&:hover fieldset": {
                        borderColor: "rgba(244, 192, 69, 0.5)",
                      },
                    },
                  }}
                />
                <TextField
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  fullWidth
                  required
                />
                <TextField
                  label="Phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  fullWidth
                  required
                />
              </Stack>
            </Fade>
          )}
          <TextField
            label="Specialization (comma-separated)"
            name="specialization"
            value={
              Array.isArray(formData.specialization)
                ? formData.specialization.join(", ")
                : formData.specialization
            }
            onChange={handleSpecializationChange}
            fullWidth
            helperText="e.g., Haircut, Beard Trim, Shaving"
          />
          <TextField
            label="Experience (years)"
            name="experience"
            type="number"
            value={formData.experience}
            onChange={handleInputChange}
            fullWidth
            inputProps={{ min: 0 }}
          />
        </Stack>
      </AnimatedDialog>

      {/* Password Display Dialog */}
      <AnimatedDialog
        open={showPasswordDialog}
        onClose={() => {
          setShowPasswordDialog(false);
          setGeneratedPassword("");
          setNewWorkerEmail("");
          setCopied(false);
          setPasswordDialogTitle("Worker Account Created");
          setSuccess("Worker added successfully");
          setTimeout(() => setSuccess(""), 3000);
        }}
        title={passwordDialogTitle}
        actions={
          <Button
            onClick={() => {
              setShowPasswordDialog(false);
              setGeneratedPassword("");
              setNewWorkerEmail("");
              setCopied(false);
              setPasswordDialogTitle("Worker Account Created");
              setSuccess(
                passwordDialogTitle === "Worker Account Created"
                  ? "Worker added successfully"
                  : "Password reset successfully"
              );
              setTimeout(() => setSuccess(""), 3000);
            }}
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
            Got it
          </Button>
        }
      >
        <Stack spacing={3}>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 2,
              p: { xs: 2, sm: 2.5 },
              borderRadius: "16px",
              background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)",
              border: "1px solid rgba(59, 130, 246, 0.2)",
              boxShadow: "0 4px 16px rgba(59, 130, 246, 0.1)",
            }}
          >
            <Box
              sx={{
                width: { xs: 40, sm: 48 },
                height: { xs: 40, sm: 48 },
                borderRadius: "12px",
                background: "linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.1) 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: { xs: "20px", sm: "24px" },
                flexShrink: 0,
              }}
            >
              ℹ️
            </Box>
            <Typography
              variant="body2"
              sx={{
                flex: 1,
                lineHeight: 1.6,
                fontSize: { xs: "0.875rem", sm: "0.9375rem" },
              }}
            >
              A new account has been created for this worker. Please share these credentials with them.
            </Typography>
          </Box>
          
          <Box
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "16px",
              background: "linear-gradient(135deg, rgba(244, 192, 69, 0.15) 0%, rgba(244, 192, 69, 0.08) 100%)",
              border: "1px solid rgba(244, 192, 69, 0.3)",
              boxShadow: "0 8px 24px rgba(244, 192, 69, 0.15)",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "2px",
                background: "linear-gradient(90deg, transparent, rgba(244, 192, 69, 0.6), transparent)",
              },
            }}
          >
            <Stack spacing={3}>
              {/* Email Section */}
              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    mb: 1,
                    display: "block",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    fontSize: "0.75rem",
                  }}
                >
                  Email Address
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: "12px",
                    background: "rgba(0, 0, 0, 0.2)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      fontFamily: "monospace",
                      fontSize: { xs: "0.95rem", sm: "1.1rem" },
                      wordBreak: "break-all",
                    }}
                  >
                    {newWorkerEmail}
                  </Typography>
                </Box>
              </Box>
              
              {/* Password Section */}
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      display: "block",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      fontSize: "0.75rem",
                    }}
                  >
                    Default Password
                  </Typography>
                  {copied && (
                    <Chip
                      label="Copied!"
                      size="small"
                      color="success"
                      sx={{
                        height: "20px",
                        fontSize: "0.7rem",
                        animation: "fadeInScale 0.3s ease",
                        "@keyframes fadeInScale": {
                          from: {
                            opacity: 0,
                            transform: "scale(0.8)",
                          },
                          to: {
                            opacity: 1,
                            transform: "scale(1)",
                          },
                        },
                      }}
                    />
                  )}
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: "12px",
                    background: copied
                      ? "rgba(34, 197, 94, 0.1)"
                      : "rgba(0, 0, 0, 0.4)",
                    border: copied
                      ? "2px solid rgba(34, 197, 94, 0.4)"
                      : "2px solid rgba(244, 192, 69, 0.3)",
                    boxShadow: copied
                      ? "0 4px 16px rgba(34, 197, 94, 0.3)"
                      : "0 4px 16px rgba(244, 192, 69, 0.2)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      borderColor: copied
                        ? "rgba(34, 197, 94, 0.5)"
                        : "rgba(244, 192, 69, 0.5)",
                      boxShadow: copied
                        ? "0 6px 20px rgba(34, 197, 94, 0.4)"
                        : "0 6px 20px rgba(244, 192, 69, 0.3)",
                    },
                  }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: copied ? "success.main" : "primary.main",
                      letterSpacing: { xs: "1px", sm: "2px" },
                      fontSize: { xs: "1.1rem", sm: "1.4rem" },
                      flex: 1,
                      textAlign: "center",
                      wordBreak: "break-all",
                      textShadow: copied
                        ? "0 0 10px rgba(34, 197, 94, 0.3)"
                        : "0 0 10px rgba(244, 192, 69, 0.3)",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {generatedPassword}
                  </Typography>
                  <IconButton
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(generatedPassword);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      } catch (err) {
                        console.error("Failed to copy:", err);
                      }
                    }}
                    sx={{
                      color: copied ? "success.main" : "primary.main",
                      background: copied
                        ? "rgba(34, 197, 94, 0.2)"
                        : "rgba(244, 192, 69, 0.15)",
                      border: copied
                        ? "1px solid rgba(34, 197, 94, 0.4)"
                        : "1px solid rgba(244, 192, 69, 0.3)",
                      width: { xs: 40, sm: 48 },
                      height: { xs: 40, sm: 48 },
                      transition: "all 0.3s ease",
                      "&:hover": {
                        background: copied
                          ? "rgba(34, 197, 94, 0.3)"
                          : "rgba(244, 192, 69, 0.25)",
                        transform: "scale(1.1)",
                        boxShadow: copied
                          ? "0 4px 12px rgba(34, 197, 94, 0.5)"
                          : "0 4px 12px rgba(244, 192, 69, 0.4)",
                      },
                      "&:active": {
                        transform: "scale(0.95)",
                      },
                    }}
                  >
                    {copied ? (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: { xs: "1.2rem", sm: "1.4rem" },
                          animation: "checkmark 0.3s ease",
                          "@keyframes checkmark": {
                            "0%": {
                              transform: "scale(0)",
                            },
                            "50%": {
                              transform: "scale(1.2)",
                            },
                            "100%": {
                              transform: "scale(1)",
                            },
                          },
                        }}
                      >
                        ✓
                      </Box>
                    ) : (
                      <ContentCopy sx={{ fontSize: { xs: "1.1rem", sm: "1.25rem" } }} />
                    )}
                  </IconButton>
                </Box>
              </Box>
            </Stack>
          </Box>
          
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 2,
              p: { xs: 2, sm: 2.5 },
              borderRadius: "16px",
              background: "linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(251, 191, 36, 0.05) 100%)",
              border: "1px solid rgba(251, 191, 36, 0.2)",
              boxShadow: "0 4px 16px rgba(251, 191, 36, 0.1)",
            }}
          >
            <Box
              sx={{
                width: { xs: 40, sm: 48 },
                height: { xs: 40, sm: 48 },
                borderRadius: "12px",
                background: "linear-gradient(135deg, rgba(251, 191, 36, 0.2) 0%, rgba(251, 191, 36, 0.1) 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: { xs: "20px", sm: "24px" },
                flexShrink: 0,
              }}
            >
              ⚠️
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  mb: 0.5,
                  color: "warning.main",
                  fontSize: { xs: "0.875rem", sm: "0.9375rem" },
                }}
              >
                Important Security Notice
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  lineHeight: 1.6,
                  fontSize: { xs: "0.8125rem", sm: "0.875rem" },
                }}
              >
                The worker should change this password immediately after their first login for security purposes.
              </Typography>
            </Box>
          </Box>
        </Stack>
      </AnimatedDialog>
    </Box>
  );
};

export default WorkerManagement;
