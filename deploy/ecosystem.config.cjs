module.exports = {
  apps: [
    {
      name: "evarti-store",
      cwd: require("node:path").resolve(__dirname, ".."),
      script: "backend/src/server.js",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "400M",
      env: { NODE_ENV: "production" },
    },
  ],
};
