const errorHandler = (err, req, res, next) => {
  console.log("\n================ ERROR =================");
  console.log("Message:", err.message);
  console.log("Name:", err.name);
  console.log("Status:", err.statusCode);
  console.log("Stack:");
  console.log(err.stack);
  console.log("========================================\n");

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};

export default errorHandler;
