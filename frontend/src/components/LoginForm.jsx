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

const LoginForm = ({ onToggleMode }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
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
      email: { required: true, type: "email", label: "Email" },
      password: { required: true, label: "Password" },
    };

    const validationErrors = validateForm(formData, validationRules);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    
    try {
      await login(formData.email, formData.password);
      // Success - clear any previous errors
      errorRef.current = null;
      submitErrorRef.current = null;
      setErrors({});
      // Don't set loading to false, let redirect happen
    } catch (error) {
      // CRITICAL: Prevent any navigation or reload
      // Extract error message properly - handle different error structures
      let errorMessage = "Invalid email or password. Please try again.";
      
      console.log("Login error:", error); // Debug log
      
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
  }, [formData, login]);

  return (
    <motion.form
      initial={{ x: 100, opacity: 0, scale: 0.95 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ x: -100, opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      onSubmit={handleSubmit}
      noValidate
    >
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
        Welcome Back
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Login to book your next appointment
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
        sx={{ mb: 3 }}
      />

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
            Logging in...
          </Box>
        ) : (
          "Login"
        )}
      </Button>

      <Typography variant="body2" textAlign="center" color="text.secondary">
        Don't have an account?{" "}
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
          Create Account
        </Button>
      </Typography>
    </motion.form>
  );
};

export default LoginForm;
