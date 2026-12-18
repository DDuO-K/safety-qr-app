import './globals.css';

export const metadata = {
  title: '안전모 특별교육 QR 현황판',
  description: '현장 특별안전보건교육 이수 현황 조회 시스템',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
