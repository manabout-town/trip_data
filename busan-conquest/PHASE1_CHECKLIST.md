# Phase 1 검수 체크리스트

> 관공서 제출 전, 이 체크리스트로 Phase 1을 자가 검증한다.

## A. 환경 셋업
- [ ] `npm install` 성공
- [ ] `.env.local` 작성 완료 (4개 변수)
- [ ] Supabase SQL Editor에서 마이그레이션 1개 실행 완료
- [ ] Supabase Authentication → Redirect URLs에 `http://localhost:3000/auth/callback` 등록

## B. 회원가입 플로우
- [ ] `/signup`에서 이메일·비밀번호·닉네임·약관 4종 입력 → 가입 성공
- [ ] 가입 직후 `auth.users` 1행 + `public.users` 1행 생성 (Supabase Studio에서 확인)
- [ ] 닉네임이 `public.users.nickname`에 그대로 반영됨
- [ ] 필수 약관 미동의 시 클라이언트 검증으로 차단됨

## C. 로그인 플로우
- [ ] `/login`에서 이메일·비밀번호로 로그인 성공 → `/map`으로 리다이렉트
- [ ] 잘못된 비밀번호 입력 시 `이메일 또는 비밀번호가 올바르지 않습니다.` 표시
- [ ] OAuth(Kakao/Google/Apple 1종 이상) 로그인 성공
- [ ] 로그인 상태에서 `/login` 접근 시 `/map`으로 리다이렉트됨

## D. 세션 & 보호 라우트
- [ ] 비로그인 상태에서 `/map` 접근 시 `/login?redirect=/map`으로 이동
- [ ] 로그아웃 후 보호 페이지 차단 확인
- [ ] 새로 고침해도 세션 유지

## E. 보안
- [ ] `SUPABASE_SERVICE_ROLE_KEY`가 브라우저 네트워크 탭에 노출되지 않음
- [ ] 다른 사용자 행 UPDATE 시도 시 RLS로 차단됨
- [ ] HTTPS 환경에서 Secure·HttpOnly 쿠키로 전송됨 (배포 후 확인)

## F. 품질
- [ ] `npm run typecheck` 통과
- [ ] `npm run lint` 통과
- [ ] Lighthouse 접근성 90점 이상 (`/login`)
- [ ] 키보드만으로 회원가입 완료 가능

## G. 디자인 일관성
- [ ] LoginScreen이 v2 HTML과 시각적으로 1:1 매칭 (모드 탭, 필드, 약관 박스, 소셜 버튼)
- [ ] 로고는 상단 파란 격자 아이콘으로 표시됨
- [ ] 컬러 토큰이 Tailwind config에서 모두 v2 값과 일치
