export const errorMiddleware = (
  error,
  req,
  res,
  next
) => {
  console.error(error.message);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      message: "Invalid request data"
    });
  }

  const status =
    error.status >= 400 && error.status < 600
      ? error.status
      : 500;

  res.status(status).json({
    message:
      status === 500
        ? "Internal server error"
        : error.message
  });
};