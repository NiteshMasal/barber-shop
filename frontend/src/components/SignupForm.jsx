import React, { useState, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { validateForm } from "../utils/validators";

const SignupForm = ({ onToggleMode }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    role: "customer",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { signup, isAuthenticated } = useAuth();
  const errorRef = useRef(null); // Use ref to persist error through re-renders
  const submitErrorRef = useRef(null); // Separate ref for submit errors
  
  // Sync error ref with state to persist through re-renders
  useEffect(() => {
    if (errors.submit) {
      submitErrorRef.current = errors.submit;
      errorRef.current = errors.submit;
    }
  }, [errors.submit]);
  
  // Restore error from ref if component re-renders and loses state
  useEffect(() => {
    if (submitErrorRef.current && !errors.submit && !isAuthenticated) {
      setErrors({ submit: submitErrorRef.current });
    }
  }, [isAuthenticated, errors.submit]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Only clear error for this specific field
    setErrors((prev) => {
      const newErrors = { ...prev };
      if (newErrors[name]) {
        newErrors[name] = "";
      }
      return newErrors;
    });
    // Clear submit error when user starts typing
    if (errorRef.current) {
      errorRef.current = null;
      setErrors((prev) => {
        const { submit, ...rest } = prev;
        return rest;
      });
    }
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    
    // Clear previous submit errors but keep refs
    submitErrorRef.current = null;
    setErrors((prev) => {
      const { submit, ...rest } = prev;
      return rest;
    });

    const validationRules = {
      fullName: { required: true, minLength: 2, label: "Full Name" },
      email: { required: true, type: "email", label: "Email" },
      password: { required: true, minLength: 6, label: "Password" },
      phone: { required: true, type: "phone", label: "Phone" },
    };

    const validationErrors = validateForm(formData, validationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    
    try {
      await signup(formData);
      // Success - clear any previous errors
      errorRef.current = null;
      submitErrorRef.current = null;
      setErrors({});
      // Don't set loading to false, let redirect happen
    } catch (error) {
      // CRITICAL: Prevent any navigation or reload
      // Extract error message properly - handle different error structures
      let errorMessage = "Signup failed. Please try again.";
      
      console.log("Signup error:", error); // Debug log
      
      if (error) {
        if (typeof error === 'string') {
          errorMessage = error;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.response?.data) {
          // Handle case where error.response.data is the message object
          const data = error.response.data;
          errorMessage = data.message || data.error || JSON.stringify(data);
        }
      }
      
      // Store error in both ref and state IMMEDIATELY before any potential re-render
      errorRef.current = errorMessage;
      submitErrorRef.current = errorMessage;
      
      // Force synchronous state update
      setErrors({ submit: errorMessage });
      setLoading(false);
      
      // Ensure error persists - use setTimeout to ensure state update happens
      setTimeout(() => {
        if (submitErrorRef.current !== errorMessage) {
          submitErrorRef.current = errorMessage;
          setErrors({ submit: errorMessage });
        }
      }, 0);
    }
  }, [formData, signup]);

  return (
    <motion.form
      initial={{ x: -100, opacity: 0, scale: 0.95 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ x: 100, opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      onSubmit={handleSubmit}
      noValidate
    >
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
        Create Account
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Join us for premium grooming services
      </Typography>

      {(errors.submit || submitErrorRef.current) && !isAuthenticated && (
        <Alert 
          severity="error" 
          sx={{ mb: 2 }}
          key={errors.submit || submitErrorRef.current} // Force re-render when error changes
          onClose={() => {
            errorRef.current = null;
            submitErrorRef.current = null;
            setErrors((prev) => {
              const { submit, ...rest } = prev;
              return rest;
            });
          }}
        >
          {errors.submit || submitErrorRef.current || "An error occurred"}
        </Alert>
      )}

      <TextField
        fullWidth
        label="Full Name"
        name="fullName"
        value={formData.fullName}
        onChange={handleChange}
        placeholder="John Doe"
        disabled={loading}
        error={!!errors.fullName}
        helperText={errors.fullName}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        label="Email Address"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="your@email.com"
        disabled={loading}
        error={!!errors.email}
        helperText={errors.email}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        label="Password"
        name="password"
        type="password"
        value={formData.password}
        onChange={handleChange}
        placeholder="••••••••"
        disabled={loading}
        error={!!errors.password}
        helperText={errors.password}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        label="Phone Number"
        name="phone"
        type="tel"
        value={formData.phone}
        onChange={handleChange}
        placeholder="+977 98XXXXXXXX"
        disabled={loading}
        error={!!errors.phone}
        helperText={errors.phone}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        select
        label="Register as"
        name="role"
        value={formData.role}
        onChange={handleChange}
        disabled={loading}
        SelectProps={{
          native: true,
        }}
        sx={{ mb: 3 }}
      >
        <option value="customer">Customer</option>
        <option value="owner">Shop Owner</option>
        <option value="barber">Barber</option>
      </TextField>

      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={loading}
        sx={{ mb: 2 }}
      >
        {loading ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CircularProgress size={20} color="inherit" />
            Creating account...
          </Box>
        ) : (
          "Create Account"
        )}
      </Button>

      <Typography variant="body2" textAlign="center" color="text.secondary">
        Already have an account?{" "}
        <Button
          variant="text"
          onClick={onToggleMode}
          sx={{
            color: "primary.main",
            fontWeight: 700,
            textTransform: "none",
            "&:hover": { textDecoration: "underline" },
          }}
        >
          Login
        </Button>
      </Typography>
    </motion.form>
  );
};

export default SignupForm;
