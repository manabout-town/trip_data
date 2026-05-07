export const metadata = { title: "위치정보 이용약관 · Busan Conquest" };

export default function LocationPage() {
  return (
    <>
      <h1 className="mb-2 text-[22px] font-extrabold">위치정보 이용약관</h1>
      <p className="mb-6 text-[12px] text-ink-dim">
        시행일자: 2026년 5월 1일 · 위치정보의 보호 및 이용 등에 관한 법률 제18조 기반
      </p>

      <Section n="제 1 조" title="목적">
        본 약관은 Busan Conquest(이하 “회사”)가 제공하는 위치정보 기반 서비스의 이용과 관련하여
        필요한 사항을 규정함을 목적으로 합니다.
      </Section>

      <Section n="제 2 조" title="수집하는 위치정보의 항목">
        <ul className="list-disc pl-5">
          <li>사용자 단말기의 GPS 좌표 (위도/경도/정확도)</li>
          <li>체크인 시점·방식(GPS/QR/수동)</li>
          <li>체크인 대상 스팟과의 산출 거리(미터)</li>
        </ul>
      </Section>

      <Section n="제 3 조" title="위치정보의 이용 목적">
        <ol className="list-decimal pl-5">
          <li>스팟 체크인 인증 및 부정 이용 방지</li>
          <li>주변 스팟 추천 및 개인화된 정복 동선 제공</li>
          <li>지역별 관광 통계 분석 (개별 식별 정보 제외 후 집계)</li>
        </ol>
      </Section>

      <Section n="제 4 조" title="위치정보의 보유 및 파기">
        체크인 시 수집된 좌표는 인증 목적이 종료된 후 익명화되어 통계로 보존되며, 개인 식별이
        가능한 형태의 위치정보는 회원 탈퇴 후 90일 이내 안전한 방법으로 파기됩니다.
      </Section>

      <Section n="제 5 조" title="위치정보의 제3자 제공">
        회사는 사용자의 위치정보를 사전 동의 없이 제3자에게 제공하지 않습니다. 다만 법령에
        의해 요구되는 경우 또는 수사기관의 영장에 의한 요청이 있는 경우는 예외로 합니다.
      </Section>

      <Section n="제 6 조" title="위치정보 동의의 철회 및 일시중지">
        회원은 언제든지 다음과 같이 위치정보 이용에 대한 동의를 철회하거나 일시 중지할 수
        있습니다.
        <ul className="mt-1 list-disc pl-5">
          <li>앱 내 [설정 → 위치 서비스]에서 토글</li>
          <li>운영체제(iOS/Android)의 위치 권한 직접 차단</li>
          <li>웹 브라우저의 사이트 설정에서 위치 권한 차단</li>
        </ul>
        동의 철회 시 GPS 체크인 기능은 사용할 수 없으며, 이 경우 QR 코드 체크인을 이용할 수
        있습니다.
      </Section>

      <Section n="제 7 조" title="아동의 권리 보호">
        만 14세 미만 아동의 개인 위치정보를 수집하는 경우 법정대리인의 동의를 받습니다.
      </Section>

      <Section n="제 8 조" title="위치정보관리책임자">
        <p>
          위치정보관리책임자: 개인정보 보호책임자 겸임 (관공서 제출 시 지정 예정)
        </p>
        <p>연락처: privacy@example.com (운영 시 별도 안내)</p>
      </Section>

      <Section n="제 9 조" title="손해배상 및 면책">
        회사는 위치정보의 수집·이용에 대한 동의 사항을 위반하여 발생한 손해를 배상합니다.
        다만 회원의 단말기 설정·통신 오류로 인한 손해에 대해서는 책임지지 않습니다.
      </Section>

      <p className="mt-8 text-[12px] text-ink-dim">
        본 약관은 「위치정보의 보호 및 이용 등에 관한 법률」 및 동법 시행령에 따라 작성되었으며,
        정식 출시 전 방송통신위원회 신고 등 절차를 거칩니다.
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
