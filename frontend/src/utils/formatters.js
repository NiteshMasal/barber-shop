// Format date and time utilities
export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatTime = (timeString) => {
  const [hours, minutes] = timeString.split(":");
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

export const getInitials = (name) => {
  return name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

export const getRoleDisplayName = (role) => {
  const roleMap = {
    admin: "Administrator",
    owner: "Shop Owner",
    barber: "Barber",
    customer: "Customer",
  };
  return roleMap[role] || role;
};
