import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "로그인 · Busan Conquest",
};

export default function LoginPage() {
  return (
    <main className="relative mx-auto min-h-[100dvh] max-w-[420px] bg-white">
      <Suspense fallback={null}>
        <LoginForm initialMode="login" />
      </Suspense>
    </main>
  );
}
