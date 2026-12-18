export const metadata = {
  title: '안전모 특별안전보건교육 QR 시스템',
  description: '협력사별 특별교육 이수현황 QR 조회 및 관리 시스템',
  manifest: '/manifest.json'
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, fontFamily: 'sans-serif', backgroundColor: '#f1f5f9', color: '#0f172a' }}>
        <header style={{ backgroundColor: '#0f172a', color: '#fff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <a href="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '17px' }}>
            안전모 특별교육 QR 관리 시스템
          </a>
          <nav style={{ display: 'flex', gap: '12px', fontSize: '14px' }}>
            <a href="/partner" style={{ color: '#93c5fd', textDecoration: 'none' }}>협력사 로그인/입력</a>
            <a href="/admin" style={{ color: '#86efac', textDecoration: 'none' }}>시공사 관리자</a>
          </nav>
        </header>
        <main style={{ maxWidth: '960px', margin: '20px auto', padding: '0 16px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
