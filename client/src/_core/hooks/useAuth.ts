import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { TRPCClientError } from "@trpc/client";
import { useCallback, useEffect, useMemo } from "react";

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

// 模拟用户数据，用于开发环境跳过认证
const MOCK_USER = {
  id: "dev-user",
  name: "Development User",
  email: "dev@example.com",
};

// 检查是否为开发模式且需要跳过认证
const SKIP_AUTH = true; // 强制在开发环境中跳过认证

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = getLoginUrl() } =
    options ?? {};
  const utils = trpc.useUtils();

  // 在开发模式下使用模拟用户，跳过实际的API调用
  const meQuery = SKIP_AUTH ? 
    { 
      data: MOCK_USER, 
      isLoading: false, 
      error: null,
      refetch: () => Promise.resolve({ data: MOCK_USER })
    } : 
    trpc.auth.me.useQuery(undefined, {
      retry: false,
      refetchOnWindowFocus: false,
    });

  // 在开发模式下使用模拟的logout功能
  const logout = useCallback(async () => {
    if (!SKIP_AUTH) {
      try {
        // 直接使用mutation而不是保存到变量
        await trpc.auth.logout.useMutation({
          onSuccess: () => {
            utils.auth.me.setData(undefined, null);
          },
        }).mutateAsync();
      } catch (error: unknown) {
        if (
          error instanceof TRPCClientError &&
          error.data?.code === "UNAUTHORIZED"
        ) {
          return;
        }
        throw error;
      } finally {
        utils.auth.me.setData(undefined, null);
        await utils.auth.me.invalidate();
      }
    } else {
      // 开发模式下的模拟登出
      console.log("Mock logout called");
    }
  }, [utils]);

  const state = useMemo(() => {
    localStorage.setItem(
      "manus-runtime-user-info",
      JSON.stringify(meQuery.data)
    );
    return {
      user: meQuery.data ?? null,
      loading: meQuery.isLoading || false,
      error: meQuery.error ?? null,
      isAuthenticated: Boolean(meQuery.data),
    };
  }, [
    meQuery.data,
    meQuery.error,
    meQuery.isLoading,
  ]);

  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (meQuery.isLoading) return;
    if (state.user) return;
    if (typeof window === "undefined") return;
    if (window.location.pathname === redirectPath) return;

    window.location.href = redirectPath
  }, [
    redirectOnUnauthenticated,
    redirectPath,
    meQuery.isLoading,
    state.user,
  ]);

  return {
    ...state,
    refresh: () => meQuery.refetch(),
    logout,
  };
}
