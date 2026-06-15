export const metadata = {
  title: 'SNS 마케팅 운영 대시보드',
  description: '부동산 구인구직 SNS 마케팅 — 초안 검토·승인·발행',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
