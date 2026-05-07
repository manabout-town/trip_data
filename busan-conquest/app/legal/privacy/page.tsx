export const metadata = { title: "개인정보 처리방침 · Busan Conquest" };

export default function PrivacyPage() {
  return (
    <>
      <h1 className="mb-2 text-[22px] font-extrabold">개인정보 처리방침</h1>
      <p className="mb-6 text-[12px] text-ink-dim">
        시행일자: 2026년 5월 1일 · 버전 1.0 (관공서 제출 초안)
      </p>

      <Section n="1" title="처리하는 개인정보 항목">
        <Table
          rows={[
            ["회원가입", "필수: 이메일, 비밀번호, 닉네임 / 선택: 위치정보 동의, 마케팅 동의"],
            ["소셜 로그인", "Apple/Google/Kakao로부터 받은 이메일·식별자"],
            ["서비스 이용", "체크인 좌표(lat/lng), 정확도, 체크인 일시·방식(GPS/QR)"],
            ["커뮤니티", "게시글 본문, 사진 URL, 좋아요·신고 이력"],
            ["자동 수집", "접속 IP, 브라우저 종류, 기기 정보, 쿠키"],
          ]}
        />
      </Section>

      <Section n="2" title="개인정보 처리 목적">
        <ul className="list-disc pl-5">
          <li>회원 식별·인증, 서비스 제공 및 개선</li>
          <li>체크인 인증, 티어 산정, 랭킹 표시</li>
          <li>커뮤니티 운영, 부정 이용 방지, 신고 처리</li>
          <li>법령 준수, 분쟁 해결, 통계 분석</li>
        </ul>
      </Section>

      <Section n="3" title="처리 및 보유 기간">
        <Table
          rows={[
            ["회원 정보", "회원 탈퇴 시까지 (탈퇴 후 90일간 분쟁 대응 위해 보존, 이후 즉시 파기)"],
            ["체크인 로그", "탈퇴 후 90일 이내 익명화 또는 삭제"],
            ["커뮤니티 게시물", "회원 본인이 직접 삭제하거나 탈퇴 시 삭제"],
            ["접속 기록", "통신비밀보호법에 따라 3개월"],
          ]}
        />
      </Section>

      <Section n="4" title="개인정보의 제3자 제공">
        회사는 원칙적으로 회원의 개인정보를 외부에 제공하지 않습니다. 단, 다음의 경우는 예외로
        합니다.
        <ul className="mt-1 list-disc pl-5">
          <li>회원이 사전 동의한 경우</li>
          <li>법령에 의해 요구되는 경우 또는 수사기관의 적법한 요청이 있는 경우</li>
        </ul>
      </Section>

      <Section n="5" title="처리위탁">
        <Table
          rows={[
            ["Supabase Inc.", "데이터베이스·인증·스토리지 호스팅 (한국 리전 ap-northeast-2)"],
            ["Vercel Inc.", "웹 애플리케이션 배포 및 CDN"],
            ["OAuth 공급자", "Apple, Google, Kakao — 소셜 로그인 시 이메일·식별자 수신"],
          ]}
        />
        위탁사는 개인정보보호법에 따른 보호 의무를 동일하게 부담합니다.
      </Section>

      <Section n="6" title="이용자의 권리">
        회원은 언제든지 다음 권리를 행사할 수 있습니다.
        <ul className="mt-1 list-disc pl-5">
          <li>개인정보의 열람·정정·삭제·처리 정지 요청</li>
          <li>회원 탈퇴 (설정 → 회원 탈퇴)</li>
          <li>위치정보·마케팅 동의 철회 (설정 → 알림/위치 서비스)</li>
        </ul>
      </Section>

      <Section n="7" title="개인정보의 안전성 확보 조치">
        <ul className="list-disc pl-5">
          <li>전송 구간 TLS/HTTPS 암호화</li>
          <li>비밀번호의 단방향 해시(bcrypt) 저장</li>
          <li>Supabase Row Level Security(RLS)로 본인 데이터 격리</li>
          <li>접근 권한 최소화 및 정기 점검</li>
          <li>QR 토큰 HMAC-SHA256 서명, GPS 정확도 검증</li>
        </ul>
      </Section>

      <Section n="8" title="개인정보 보호책임자">
        <Table
          rows={[
            ["성명/직위", "개인정보 보호책임자 (관공서 제출 시 지정)"],
            ["연락처", "privacy@example.com (운영 시 별도 안내)"],
          ]}
        />
      </Section>

      <Section n="9" title="고지 의무">
        본 방침은 법령·서비스 변경에 따라 개정될 수 있으며, 변경 시 시행 7일 전 공지합니다.
      </Section>

      <p className="mt-8 text-[12px] text-ink-dim">
        본 방침은 개인정보보호법 제30조 및 동법 시행령에 따라 작성되었습니다.
      </p>
    </>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h2 className="mb-1.5 text-[15px] font-bold text-ink">
        {n}. {title}
      </h2>
      <div className="text-ink-mid">{children}</div>
    </section>
  );
}

function Table({ rows }: { rows: [string, string][] }) {
  return (
    <table className="my-2 w-full border-collapse text-[12px]">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} className="border-b border-line last:border-b-0">
            <th className="w-[30%] bg-bg px-3 py-2 text-left font-semibold text-ink">{k}</th>
            <td className="px-3 py-2 text-ink-mid">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
