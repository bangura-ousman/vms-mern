export const errorText = (err) =>
  err.response?.data?.message || 'Something went wrong. Please try again.';