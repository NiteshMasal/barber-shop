import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Container,
  Box,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
  useTheme,
  useMediaQuery,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMobileOpen(false);
    setAnchorEl(null);
  };

  const handleBookNow = () => {
    if (isAuthenticated && user?.role === "customer") {
      navigate("/appointments");
    } else {
      navigate("/login");
    }
    setMobileOpen(false);
  };

  const goToSection = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate(`/${hash}`);
    } else {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const navItems = [
    { label: "Home", action: () => goToSection("#hero") },
    { label: "Services", action: () => goToSection("#services") },
    { label: "Story", action: () => goToSection("#story") },
    { label: "Contact", action: () => goToSection("#contact") },
  ];

  const authLinks = isAuthenticated ? (
    <>
      {user?.role === "customer" && (
        <>
          <Button
            color="inherit"
            component={Link}
            to="/appointments"
            onClick={() => setMobileOpen(false)}
            sx={{ mx: 1 }}
          >
            My Appointments
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            sx={{ mx: 1 }}
          >
            Dashboard
          </Button>
        </>
      )}
      {user?.role === "owner" && (
        <Button
          color="inherit"
          component={Link}
          to="/owner/dashboard"
          onClick={() => setMobileOpen(false)}
          sx={{ mx: 1 }}
        >
          Owner Dashboard
        </Button>
      )}
      {user?.role === "barber" && (
        <Button
          color="inherit"
          component={Link}
          to="/barber/dashboard"
          onClick={() => setMobileOpen(false)}
          sx={{ mx: 1 }}
        >
          Barber Dashboard
        </Button>
      )}
      {user?.role === "admin" && (
        <Button
          color="inherit"
          component={Link}
          to="/admin/dashboard"
          onClick={() => setMobileOpen(false)}
          sx={{ mx: 1 }}
        >
          Admin Panel
        </Button>
      )}
      <Button
        color="inherit"
        onClick={handleMenuClick}
        endIcon={<PersonIcon />}
        sx={{ mx: 1 }}
      >
        {user?.fullName}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            bgcolor: "background.paper",
            minWidth: 200,
            mt: 1,
            borderRadius: 2,
            border: "1px solid rgba(255, 255, 255, 0.1)",
          },
        }}
      >
        <MenuItem
          component={Link}
          to="/profile"
          onClick={() => {
            handleMenuClose();
            setMobileOpen(false);
          }}
        >
          <PersonIcon sx={{ mr: 1 }} />
          Profile
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <LogoutIcon sx={{ mr: 1 }} />
          Logout
        </MenuItem>
      </Menu>
    </>
  ) : (
    <Button
      color="inherit"
      component={Link}
      to="/signup"
      onClick={() => setMobileOpen(false)}
      sx={{ mx: 1 }}
    >
      Join
    </Button>
  );

  const drawer = (
    <Box sx={{ width: 280, height: "100%", bgcolor: "background.default" }}>
      <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" sx={{ color: "primary.main", fontWeight: 700 }}>
          BARBER ELITE
        </Typography>
        <IconButton onClick={() => setMobileOpen(false)} sx={{ color: "text.primary" }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item.label} disablePadding>
            <ListItemButton onClick={item.action}>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        {isAuthenticated && (
          <>
            {user?.role === "customer" && (
              <>
                <ListItem disablePadding>
                  <ListItemButton
                    component={Link}
                    to="/appointments"
                    onClick={() => setMobileOpen(false)}
                  >
                    <ListItemText primary="My Appointments" />
                  </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                  <ListItemButton
                    component={Link}
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                  >
                    <ListItemText primary="Dashboard" />
                  </ListItemButton>
                </ListItem>
              </>
            )}
            {user?.role === "owner" && (
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to="/owner/dashboard"
                  onClick={() => setMobileOpen(false)}
                >
                  <ListItemText primary="Owner Dashboard" />
                </ListItemButton>
              </ListItem>
            )}
            {user?.role === "barber" && (
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to="/barber/dashboard"
                  onClick={() => setMobileOpen(false)}
                >
                  <ListItemText primary="Barber Dashboard" />
                </ListItemButton>
              </ListItem>
            )}
            {user?.role === "admin" && (
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                >
                  <ListItemText primary="Admin Panel" />
                </ListItemButton>
              </ListItem>
            )}
            <Divider sx={{ my: 1 }} />
            <ListItem disablePadding>
              <ListItemButton
                component={Link}
                to="/profile"
                onClick={() => setMobileOpen(false)}
              >
                <PersonIcon sx={{ mr: 2 }} />
                <ListItemText primary="Profile" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 2 }} />
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          </>
        )}
        {!isAuthenticated && (
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/signup"
              onClick={() => setMobileOpen(false)}
            >
              <ListItemText primary="Join" />
            </ListItemButton>
          </ListItem>
        )}
        <Divider sx={{ my: 1 }} />
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleBookNow}
            sx={{
              bgcolor: "primary.main",
              color: "primary.contrastText",
              mx: 2,
              my: 1,
              borderRadius: 2,
              "&:hover": {
                bgcolor: "primary.dark",
              },
            }}
          >
            <ListItemText primary="Book Appointment" sx={{ textAlign: "center" }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <AppBar position="sticky" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ py: 1 }}>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              color: "primary.main",
              fontWeight: 700,
              textDecoration: "none",
              mr: 4,
              flexGrow: { xs: 1, md: 0 },
            }}
          >
            BARBER ELITE
          </Typography>

          {!isMobile && (
            <Box sx={{ flexGrow: 1, display: "flex", gap: 1 }}>
              {navItems.map((item) => (
                <Button key={item.label} color="inherit" onClick={item.action}>
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          {!isMobile && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {authLinks}
              <Button
                variant="contained"
                onClick={handleBookNow}
                sx={{
                  ml: 2,
                  px: 3,
                }}
              >
                Book Appointment
              </Button>
            </Box>
          )}

          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="end"
              onClick={() => setMobileOpen(true)}
              sx={{ ml: "auto" }}
            >
              <MenuIcon />
            </IconButton>
          )}
        </Toolbar>
      </Container>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{
          keepMounted: true,
        }}
        PaperProps={{
          sx: {
            bgcolor: "background.default",
          },
        }}
      >
        {drawer}
      </Drawer>
    </AppBar>
  );
};

export default Navbar;
