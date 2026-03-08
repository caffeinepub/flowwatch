/**
 * Auth context — thin wrapper around useInternetIdentity.
 * Usage: import { useAuth } from "@/auth"
 */
import { useInternetIdentity } from "@/hooks/useInternetIdentity";

export function useAuth() {
  const { identity, login, clear, isInitializing, isLoggingIn } =
    useInternetIdentity();

  return {
    user: identity ?? null,
    login,
    logout: clear,
    isInitializing,
    isLoggingIn,
    isLoggedIn: !!identity,
  };
}
