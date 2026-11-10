import "server-only";

export type DevelopmentCredentials = {
  email: string;
  password: string;
};

export function getDevelopmentCredentials(nextPath: string): DevelopmentCredentials | undefined {
  if (process.env.NODE_ENV !== "development") return undefined;

  if (nextPath.startsWith("/admin")) {
    return {
      email: process.env.DEV_ADMIN_EMAIL ?? "admin@titancarreon.local",
      password: process.env.DEV_ADMIN_PASSWORD ?? "TitanAdmin123!",
    };
  }

  return {
    email: process.env.DEV_CLIENT_EMAIL ?? "client@titancarreon.local",
    password: process.env.DEV_CLIENT_PASSWORD ?? "TitanPortal123!",
  };
}
