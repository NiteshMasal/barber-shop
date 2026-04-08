import React, { useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  Box,
  Container,
  Paper,
  Stack,
  Chip,
  Typography,
  useTheme,
  useMediaQuery,
  Grid,
} from "@mui/material";
import { motion } from "framer-motion";
import LoginForm from "../components/LoginForm";
import SignupForm from "../components/SignupForm";

const AuthPage = () => {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [isLogin, setIsLogin] = useState(location.pathname === "/login");
  const navigate = useNavigate();

  const toggleMode = useCallback(() => {
    setIsLogin((prev) => {
      const newIsLogin = !prev;
      navigate(newIsLogin ? "/login" : "/signup", { replace: true });
      return newIsLogin;
    });
  }, [navigate]);

  const VisualSection = () => (
    <Box
      sx={{
        position: "relative",
        height: { xs: "auto", md: "100%" },
        minHeight: { xs: 300, md: "100%" },
        backgroundImage:
          "url(https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: { xs: "none", md: "flex" },
        alignItems: "center",
        justifyContent: "center",
        p: 4,
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(12, 12, 18, 0.85) 0%, rgba(15, 16, 24, 0.75) 100%)",
        },
      }}
    >
      <Box sx={{ position: "relative", zIndex: 1, color: "white", textAlign: "center" }}>
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Typography
            variant="h3"
            sx={{
              mb: 2,
              "& span": {
                color: "primary.main",
                fontFamily: '"Playfair Display", serif',
              },
            }}
          >
            Welcome to <span>Barber Elite</span>
          </Typography>
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Typography variant="h6" sx={{ mb: 4, color: "text.secondary" }}>
            Experience world-class grooming services in Nepal
          </Typography>
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Stack spacing={2} alignItems="center">
            {["Premium Service", "Expert Barbers", "Modern Techniques"].map((badge) => (
              <Chip
                key={badge}
                label={badge}
                sx={{
                  bgcolor: "rgba(244, 192, 69, 0.12)",
                  border: "1px solid rgba(244, 192, 69, 0.3)",
                  color: "white",
                  fontWeight: 600,
                  px: 2,
                  py: 3,
                }}
              />
            ))}
          </Stack>
        </motion.div>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0b0c12 0%, #0f1018 50%, #0d0e14 100%)",
        position: "relative",
        overflow: "hidden",
        py: 4,
        px: 2,
        "&::before": {
          content: '""',
          position: "absolute",
          top: "-50%",
          right: "-20%",
          width: 800,
          height: 800,
          background: "radial-gradient(circle, rgba(244, 192, 69, 0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        },
        "&::after": {
          content: '""',
          position: "absolute",
          bottom: "-30%",
          left: "-10%",
          width: 600,
          height: 600,
          background: "radial-gradient(circle, rgba(244, 192, 69, 0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        },
      }}
    >
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Grid container sx={{ minHeight: { xs: "auto", md: 600 } }}>
          {isLogin && !isMobile && (
            <Grid item md={6}>
              <VisualSection />
            </Grid>
          )}

          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: { xs: 3, md: 5 },
                bgcolor: "rgba(255, 255, 255, 0.02)",
                backdropFilter: "blur(20px)",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Box sx={{ width: "100%", maxWidth: 420 }}>
                <AnimatePresence mode="wait">
                  {isLogin ? (
                    <LoginForm key="login" onToggleMode={toggleMode} />
                  ) : (
                    <SignupForm key="signup" onToggleMode={toggleMode} />
                  )}
                </AnimatePresence>
              </Box>
            </Paper>
          </Grid>

          {!isLogin && !isMobile && (
            <Grid item md={6}>
              <VisualSection />
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
};

export default AuthPage;
