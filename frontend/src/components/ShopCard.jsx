import React from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Rating,
  Chip,
} from "@mui/material";
import { LocationOn } from "@mui/icons-material";

const ShopCard = ({ shop, onSelect }) => {
  const handleViewDetails = () => {
    onSelect(shop._id);
  };

  const ratingValue =
    shop.categoryRating !== undefined && shop.categoryRating !== null
      ? shop.categoryRating
      : shop.rating || 0;
  const reviewCount =
    shop.categoryReviewCount !== undefined && shop.categoryReviewCount !== null
      ? shop.categoryReviewCount
      : shop.reviewCount || 0;

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-6px) scale(1.01)",
          boxShadow: 6,
        },
      }}
    >
      <CardMedia
        component="div"
        sx={{
          height: { xs: 160, sm: 180, md: 210 },
          backgroundImage: shop.shopImage
            ? `url(${shop.shopImage})`
            : "linear-gradient(135deg, #1f2937, #0f172a)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "3.6rem",
        }}
      >
        {!shop.shopImage && "✂️"}
      </CardMedia>
      <CardContent
        sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}
      >
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
          {shop.name}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
          <LocationOn sx={{ fontSize: 18, color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            {shop.location?.city}
          </Typography>
        </Box>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            flexGrow: 1,
          }}
        >
          {shop.description}
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Rating value={ratingValue} readOnly size="small" />
            <Typography
              variant="body2"
              sx={{ color: "warning.main", fontWeight: 600 }}
            >
              {ratingValue} ({reviewCount} reviews)
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={handleViewDetails}
            sx={{
              background: "linear-gradient(135deg, #22d3ee 0%, #8b5cf6 100%)",
              "&:hover": {
                background: "linear-gradient(135deg, #38e0f4 0%, #9d6ff7 100%)",
              },
            }}
          >
            View Details
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ShopCard;
