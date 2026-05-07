export const metadata = { title: "이용약관 · Busan Conquest" };

export default function TermsPage() {
  return (
    <>
      <h1 className="mb-2 text-[22px] font-extrabold">서비스 이용약관</h1>
      <p className="mb-6 text-[12px] text-ink-dim">
        시행일자: 2026년 5월 1일 · 버전 1.0 (Phase 5)
      </p>

      <Section n="제 1 조" title="목적">
        본 약관은 Busan Conquest(이하 “회사”)가 제공하는 부산 정복 모바일 서비스(이하 “서비스”)의
        이용과 관련하여 회사와 회원 사이의 권리·의무 및 책임 사항을 규정함을 목적으로 합니다.
      </Section>

      <Section n="제 2 조" title="용어의 정의">
        <ol className="list-decimal pl-5">
          <li>“회원”이란 본 약관에 동의하고 서비스에 가입한 자를 말합니다.</li>
          <li>“스팟”이란 부산광역시 16개 구·군에 위치한 관광·문화·자연 명소를 의미합니다.</li>
          <li>“정복”이란 회원이 스팟을 GPS 또는 QR 코드로 인증하는 행위를 말합니다.</li>
          <li>“티어”란 회원의 누적 정복 스팟 수에 따라 부여되는 7단계의 등급을 말합니다.</li>
        </ol>
      </Section>

      <Section n="제 3 조" title="약관의 효력 및 변경">
        본 약관은 회원이 동의하고 가입을 완료한 시점부터 효력이 발생합니다. 회사는 관련 법령을
        위반하지 않는 범위에서 약관을 변경할 수 있으며, 변경 시 최소 7일 전(불리한 변경의 경우
        30일 전) 서비스 내 공지사항을 통해 안내합니다.
      </Section>

      <Section n="제 4 조" title="회원가입 및 계정 관리">
        <ol className="list-decimal pl-5">
          <li>회원가입은 본인 명의로만 가능하며, 타인 정보의 도용은 금지됩니다.</li>
          <li>회원은 가입 시 정확한 정보를 제공해야 하며, 변경 시 즉시 수정하여야 합니다.</li>
          <li>회원은 자신의 계정 정보를 제3자에게 양도·대여할 수 없습니다.</li>
        </ol>
      </Section>

      <Section n="제 5 조" title="서비스의 제공 및 변경">
        회사는 회원에게 정복 지도, 체크인, 티어 시스템, 커뮤니티, 위시리스트 등의 기능을
        제공합니다. 시스템 점검·기술적 사유 등의 경우 사전 공지 후 일시 중단할 수 있습니다.
      </Section>

      <Section n="제 6 조" title="회원의 의무">
        회원은 다음 행위를 하여서는 안 됩니다.
        <ol className="mt-1 list-decimal pl-5">
          <li>허위 위치 정보(GPS 스푸핑 등)로 체크인을 수행하는 행위</li>
          <li>QR 토큰의 위·변조 또는 무단 복제·재배포 행위</li>
          <li>타인의 정보 도용, 명예훼손, 불법 정보 게재</li>
          <li>스팸·광고성 게시, 자동화된 어뷰징 행위</li>
        </ol>
      </Section>

      <Section n="제 7 조" title="게시물의 관리">
        회원이 작성한 게시물의 저작권은 작성자에게 귀속됩니다. 회사는 운영 목적으로 게시물을
        검색·추천·통계에 활용할 수 있습니다. 동일 게시물에 신고가 3건 이상 누적되면 자동으로
        비공개 처리되며, 검토 후 영구 삭제될 수 있습니다.
      </Section>

      <Section n="제 8 조" title="회원 탈퇴 및 이용 제한">
        <ol className="list-decimal pl-5">
          <li>회원은 언제든지 설정 메뉴에서 탈퇴할 수 있습니다.</li>
          <li>탈퇴 시 개인정보는 처리방침에 따라 즉시 또는 일정 기간 후 파기됩니다.</li>
          <li>약관을 위반한 경우 사전 통지 후 이용을 제한할 수 있습니다.</li>
        </ol>
      </Section>

      <Section n="제 9 조" title="책임의 제한">
        천재지변, 통신장애 등 회사의 통제 범위를 벗어난 사유로 인한 손해에 대해서는 책임지지
        않습니다. 회원의 본인 부주의로 발생한 손해에 대해 회사는 책임지지 않습니다.
      </Section>

      <Section n="제 10 조" title="분쟁 해결 및 관할">
        본 약관에 관한 분쟁은 대한민국 법령에 따르며, 부산지방법원을 합의 관할 법원으로 합니다.
      </Section>

      <p className="mt-8 text-[12px] text-ink-dim">
        본 약관은 관공서 제출 v1.0 기준 초안이며, 정식 출시 전 법무 검토를 거쳐 보완됩니다.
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
