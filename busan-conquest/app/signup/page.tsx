import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "회원가입 · Busan Conquest",
};

export default function SignupPage() {
  return (
    <main className="relative mx-auto min-h-[100dvh] max-w-[420px] bg-white">
      <Suspense fallback={null}>
        <LoginForm initialMode="signup" />
      </Suspense>
    </main>
  );
}
