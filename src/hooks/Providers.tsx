"use client";
import AuthNavigationGuard from "@/Components/Authentication/AuthNavigationGuard";
import ReactHotToast from "@/Components/ReusableComponents/Toast/ReactHotToast";
import "@/services/apiResource";
import { getQueryClient } from "@/services/util";
import { QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import React, { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

const Providers = (props: Props) => {
  const [queryClient] = React.useState(getQueryClient);
  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ReactHotToast />
        <AuthNavigationGuard />
        {props.children}
      </QueryClientProvider>
    </SessionProvider>
  );
};

export default Providers;
