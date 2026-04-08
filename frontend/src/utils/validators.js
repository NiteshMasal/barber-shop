// Form validation utilities
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validatePhone = (phone) => {
  const regex = /^[0-9]{10}$/;
  return regex.test(phone.replace(/\D/g, ""));
};

export const validateForm = (formData, rules) => {
  const errors = {};

  Object.keys(rules).forEach((field) => {
    const value = formData[field];
    const rule = rules[field];

    if (rule.required && (!value || value.trim() === "")) {
      errors[field] = `${rule.label} is required`;
      return;
    }

    if (value && rule.type === "email" && !validateEmail(value)) {
      errors[field] = "Invalid email";
      return;
    }

    if (value && rule.type === "phone" && !validatePhone(value)) {
      errors[field] = "Invalid phone number";
      return;
    }

    if (value && rule.minLength && value.length < rule.minLength) {
      errors[field] =
        `${rule.label} must be at least ${rule.minLength} characters`;
      return;
    }
  });

  return errors;
};
