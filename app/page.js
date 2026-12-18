'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function HomePage() {
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    supabase.from('companies').select('*').order('name').then(({ data }) => {
      if (data) setCompanies(data);
    });
  }, []);

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px' }}>
      <h2 style={{ marginTop: 0 }}>협력사별 특별교육 이수현황 바로가기</h2>
      <p style={{ color: '#475569', fontSize: '14px' }}>
        안전모 QR코드를 스캔하면 해당 협력사 페이지로 즉시 연결됩니다. 아래에서 협력사를 직접 선택하여 조회할 수도 있습니다.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px', marginTop: '16px' }}>
        {companies.map(c => (
          <a key={c.id} href={`/qr/${c.prefix}`} style={{ display: 'block', padding: '16px', border: '1px solid #cbd5e1', borderRadius: '10px', textDecoration: 'none', color: '#0f172a', background: '#f8fafc' }}>
            <div style={{ fontWeight: 700, fontSize: '16px' }}>{c.name}</div>
            <div style={{ fontSize: '13px', color: '#2563eb', marginTop: '4px' }}>코드: {c.prefix} → 현황 조회</div>
          </a>
        ))}
        {companies.length === 0 && (
          <div style={{ color: '#64748b', fontSize: '14px' }}>등록된 협력사가 없습니다. 시공사 관리자 메뉴에서 먼저 협력사를 등록해 주세요.</div>
        )}
      </div>
    </div>
  );
}
