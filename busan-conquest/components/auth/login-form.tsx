"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { clsx } from "clsx";
import { BLogo } from "@/components/b-logo";
import { Field } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { signInWithPassword, signUpWithPassword, signInWithOAuth } from "@/app/login/actions";

type Mode = "login" | "signup";
type Agreed = {
  all: boolean;
  terms: boolean;
  privacy: boolean;
  location: boolean;
  marketing: boolean;
};

const initialAgreed: Agreed = {
  all: false,
  terms: false,
  privacy: false,
  location: false,
  marketing: false,
};

export function LoginForm({ initialMode = "login" }: { initialMode?: Mode }) {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const redirect = searchParams.get("redirect") ?? "/map";

  const [mode, setMode] = useState<Mode>(initialMode);
  const [agreed, setAgreed] = useState<Agreed>(initialAgreed);
  const [formError, setFormError] = useState<string | null>(errorParam);
  const [pending, startTransition] = useTransition();

  const toggleAll = () => {
    const v = !agreed.all;
    setAgreed({ all: v, terms: v, privacy: v, location: v, marketing: v });
  };
  const toggle = (k: keyof Omit<Agreed, "all">) => {
    const next = { ...agreed, [k]: !agreed[k] };
    next.all = next.terms && next.privacy && next.location && next.marketing;
    setAgreed(next);
  };

  async function onSubmit(formData: FormData) {
    setFormError(null);
    const action = mode === "login" ? signInWithPassword : signUpWithPassword;

    if (mode === "signup") {
      if (!agreed.terms || !agreed.privacy) {
        setFormError("필수 약관에 동의해 주세요.");
        return;
      }
      formData.set("location_opt_in", String(agreed.location));
      formData.set("marketing_opt_in", String(agreed.marketing));
    }
    formData.set("redirect", redirect);

    startTransition(async () => {
      const result = await action(formData);
      if (result?.error) setFormError(result.error);
    });
  }

  function onSocial(provider: "kakao" | "apple" | "google") {
    startTransition(async () => {
      const result = await signInWithOAuth(provider, redirect);
      if (result?.error) setFormError(result.error);
    });
  }

  return (
    <div className="absolute inset-0 overflow-y-auto bg-white">
      {/* Hero */}
      <div className="relative flex h-[200px] flex-col items-end justify-end pb-6 bg-gradient-to-b from-[rgba(52,120,246,0.08)] to-white">
        {/* Decorative circles */}
        <div className="absolute -left-[60px] -top-[60px] h-[180px] w-[180px] rounded-full bg-[rgba(52,120,246,0.08)] opacity-50" />
        <div className="absolute -right-[40px] -top-[20px] h-[120px] w-[120px] rounded-full bg-[rgba(52,120,246,0.08)] opacity-40" />
        <div className="mx-auto flex flex-col items-center">
          <div className="mb-3 animate-float drop-shadow-[0_8px_20px_rgba(52,120,246,0.18)]">
            <BLogo size={72} />
          </div>
          <div className="text-[20px] font-extrabold tracking-tight text-ink">
            Busan Conquest
          </div>
          <div className="mt-1 text-[11px] tracking-[0.2em] text-ink-dim">
            부산 정복 프로젝트
          </div>
        </div>
      </div>

      {/* Mode tabs */}
      <div className="mx-5 mb-5 flex gap-1">
        {(["login", "signup"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => {
              setMode(m);
              setFormError(null);
            }}
            className={clsx(
              "tap flex-1 rounded-field border px-3 py-3 text-sm font-bold transition",
              mode === m
                ? "border-v2-blue bg-v2-blue text-white shadow-raised"
                : "border-line bg-bg text-ink-dim",
            )}
          >
            {m === "login" ? "로그인" : "회원가입"}
          </button>
        ))}
      </div>

      <form action={onSubmit} className="px-5 pb-10">
        <Field
          label="이메일 주소"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
        <Field
          label="비밀번호"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={8}
          placeholder="8자 이상"
        />
        {mode === "signup" && (
          <>
            <Field
              label="비밀번호 확인"
              name="password_confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />
            <Field
              label="닉네임"
              name="nickname"
              type="text"
              required
              minLength={2}
              maxLength={20}
              placeholder="2~20자"
            />

            <div className="mb-4 rounded-card border border-line bg-bg p-4">
              <div className="mb-2.5 text-[13px] font-bold text-ink">이용 약관 동의</div>
              {/* All */}
              <button
                type="button"
                onClick={toggleAll}
                className="flex w-full items-center gap-2.5 border-b border-v2-blue/15 py-2.5"
              >
                <CheckBox checked={agreed.all} round />
                <span className="text-[14px] font-bold text-ink">전체 동의</span>
              </button>
              <CheckRow
                label="서비스 이용약관"
                required
                checked={agreed.terms}
                onClick={() => toggle("terms")}
              />
              <CheckRow
                label="개인정보 처리방침"
                required
                checked={agreed.privacy}
                onClick={() => toggle("privacy")}
              />
              <CheckRow
                label="위치정보 서비스 이용"
                checked={agreed.location}
                onClick={() => toggle("location")}
              />
              <CheckRow
                label="마케팅 정보 수신"
                checked={agreed.marketing}
                onClick={() => toggle("marketing")}
              />
            </div>
          </>
        )}

        {mode === "login" && (
          <div className="-mt-1 mb-4 text-right">
            <Link
              href="/login/forgot"
              className="text-xs font-semibold text-v2-blue hover:underline"
            >
              비밀번호 찾기
            </Link>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="mb-3 rounded-field border border-v2-red/30 bg-v2-red/5 px-3 py-2 text-[12px] font-medium text-v2-red"
          >
            {formError}
          </div>
        )}

        <Button type="submit" loading={pending} className="mb-3 w-full">
          {mode === "login" ? "부산 정복 시작하기 →" : "탐험가 등록하기 →"}
        </Button>

        {/* Divider */}
        <div className="mb-3 flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <div className="text-[11px] text-ink-dim">또는</div>
          <div className="h-px flex-1 bg-line" />
        </div>

        <Button
          type="button"
          variant="social"
          className="mb-2 w-full"
          onClick={() => onSocial("apple")}
          disabled={pending}
        >
          <span aria-hidden></span>
          <span className="ml-2">Apple로 계속하기</span>
        </Button>
        <Button
          type="button"
          variant="social"
          className="mb-2 w-full bg-[#FEE500] text-[#191600]"
          onClick={() => onSocial("kakao")}
          disabled={pending}
        >
          <span aria-hidden>💬</span>
          <span className="ml-2">카카오로 계속하기</span>
        </Button>
        <Button
          type="button"
          variant="social"
          className="w-full"
          onClick={() => onSocial("google")}
          disabled={pending}
        >
          <span aria-hidden>🔵</span>
          <span className="ml-2">Google로 계속하기</span>
        </Button>
      </form>
    </div>
  );
}

function CheckBox({ checked, round }: { checked: boolean; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={clsx(
        "flex shrink-0 items-center justify-center transition",
        round ? "h-[22px] w-[22px] rounded-full border-2" : "h-5 w-5 rounded-md border-[1.5px]",
        checked
          ? "border-v2-blue bg-v2-blue shadow-focus"
          : "border-line-strong bg-white",
      )}
    >
      {checked && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </span>
  );
}

function CheckRow({
  label,
  required,
  checked,
  onClick,
}: {
  label: string;
  required?: boolean;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 py-1.5 pl-6 text-left"
    >
      <CheckBox checked={checked} />
      <span className="flex-1 text-[13px] text-ink">
        {label}
        {required ? (
          <span className="ml-1 text-[11px] text-v2-red">(필수)</span>
        ) : (
          <span className="ml-1 text-[11px] text-ink-dim">(선택)</span>
        )}
      </span>
    </button>
  );
}
