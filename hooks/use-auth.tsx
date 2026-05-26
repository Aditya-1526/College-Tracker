"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import { apiClient } from "@/lib/api-client";

type User = {
  id: string;
  name: string;
  email: string;
};

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (payload: { email: string; password: string }) => Promise<User>;
  signup: (payload: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => apiClient<{ user: User | null }>("/api/auth/me")
  });

  const loginMutation = useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      apiClient<{ user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: (data) => queryClient.setQueryData(["me"], { user: data.user })
  });

  const signupMutation = useMutation({
    mutationFn: (payload: { name: string; email: string; password: string }) =>
      apiClient<{ user: User }>("/api/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: (data) => queryClient.setQueryData(["me"], { user: data.user })
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiClient<Record<string, never>>("/api/auth/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(["me"], { user: null });
      queryClient.invalidateQueries({ queryKey: ["colleges"] });
      queryClient.invalidateQueries({ queryKey: ["saved"] });
    }
  });

  return (
    <AuthContext.Provider
      value={{
        user: me.data?.user ?? null,
        isLoading: me.isLoading,
        login: async (payload) => (await loginMutation.mutateAsync(payload)).user,
        signup: async (payload) => (await signupMutation.mutateAsync(payload)).user,
        logout: async () => {
          await logoutMutation.mutateAsync();
        }
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
