import type { NextConfig } from "next";
import { loadConfig } from "./lib/server/config";

loadConfig();

export default {
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/adapter-better-sqlite3"],
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    }];
  },
} satisfies NextConfig;
