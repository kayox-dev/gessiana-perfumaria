export default {
  outputFileTracingRoot: process.cwd(),
  devIndicators: false,
  ...(process.env.STATIC_EXPORT === "1" ? { output: "export", trailingSlash: true } : {}),
};
