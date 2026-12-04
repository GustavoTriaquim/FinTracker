import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({ 
  plugins: [react(), tailwindcss()], 
  envDir: "../..",
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3333",
        rewrite: (path) => path.replace(/^\/api/, ""),
      }
    }
  }
});