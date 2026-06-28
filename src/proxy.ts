export { auth as proxy } from "@/auth";

export const config = {
  // Protect the profile area and bet details. The `authorized` callback in
  // src/auth.ts decides access; unauthenticated users are sent to /login.
  matcher: ["/profile/:path*", "/bets/:path*"],
};
