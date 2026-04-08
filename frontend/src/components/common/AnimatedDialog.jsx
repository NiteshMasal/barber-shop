import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Slide,
  Fade,
} from "@mui/material";
import { styled } from "@mui/material/styles";

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    background: "linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(10, 14, 27, 0.98) 100%)",
    backdropFilter: "blur(20px)",
    borderRadius: "24px",
    border: "1px solid rgba(244, 192, 69, 0.2)",
    boxShadow: "0 25px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05) inset",
    overflow: "hidden",
    position: "relative",
    margin: { xs: "16px", sm: "32px" },
    maxHeight: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" },
    "&::before": {
      content: '""',
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: "3px",
      background: "linear-gradient(90deg, transparent, rgba(244, 192, 69, 0.6), transparent)",
      zIndex: 1,
    },
    "&::after": {
      content: '""',
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "radial-gradient(circle at 50% 0%, rgba(244, 192, 69, 0.05) 0%, transparent 50%)",
      pointerEvents: "none",
      zIndex: 0,
    },
    [theme.breakpoints.down("sm")]: {
      borderRadius: "20px",
      margin: "16px",
      maxWidth: "calc(100% - 32px) !important",
    },
  },
  "& .MuiBackdrop-root": {
    background: "rgba(0, 0, 0, 0.75)",
    backdropFilter: "blur(4px)",
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  background: "linear-gradient(135deg, rgba(244, 192, 69, 0.1) 0%, rgba(244, 192, 69, 0.05) 100%)",
  padding: { xs: "20px 24px", sm: "24px 32px" },
  borderBottom: "1px solid rgba(244, 192, 69, 0.15)",
  position: "relative",
  zIndex: 1,
  "& .MuiTypography-root": {
    fontSize: { xs: "1.25rem", sm: "1.5rem" },
    fontWeight: 700,
    background: "linear-gradient(135deg, #f4c045 0%, #d6a11c 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    textAlign: { xs: "center", sm: "left" },
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: { xs: "24px", sm: "32px" },
  position: "relative",
  zIndex: 1,
  "&::-webkit-scrollbar": {
    width: "8px",
  },
  "&::-webkit-scrollbar-track": {
    background: "rgba(255, 255, 255, 0.05)",
    borderRadius: "4px",
  },
  "&::-webkit-scrollbar-thumb": {
    background: "rgba(244, 192, 69, 0.3)",
    borderRadius: "4px",
    "&:hover": {
      background: "rgba(244, 192, 69, 0.5)",
    },
  },
  [theme.breakpoints.down("sm")]: {
    maxHeight: "calc(100vh - 200px)",
    overflowY: "auto",
  },
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: { xs: "16px 24px", sm: "20px 32px" },
  borderTop: "1px solid rgba(255, 255, 255, 0.05)",
  background: "rgba(0, 0, 0, 0.2)",
  gap: "12px",
  flexWrap: { xs: "wrap", sm: "nowrap" },
  justifyContent: { xs: "center", sm: "flex-end" },
  position: "relative",
  zIndex: 1,
}));

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const AnimatedDialog = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = "sm",
  fullWidth = true,
  ...props
}) => {
  return (
    <StyledDialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      TransitionProps={{
        timeout: 400,
      }}
      {...props}
    >
      <Fade in={open} timeout={300}>
        <Box>
          <StyledDialogTitle>{title}</StyledDialogTitle>
          <StyledDialogContent>{children}</StyledDialogContent>
          {actions && <StyledDialogActions>{actions}</StyledDialogActions>}
        </Box>
      </Fade>
    </StyledDialog>
  );
};

export default AnimatedDialog;
