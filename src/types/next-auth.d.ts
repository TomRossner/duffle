import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      /** A new account that hasn't given its birth date yet, so it can't use the app (src/lib/age.ts). */
      needsBirthDate: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    sessionVersion?: number;
    needsBirthDate?: boolean;
  }
}
