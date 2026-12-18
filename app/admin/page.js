'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from '../../lib/supabase';

export default function AdminPage() {
  const [companies, setCompanies] = useState([]);
  const [qrMap, setQrMap] = useState({});
  const [name, setName] = useState('');
  const [prefix, setPrefix] = useState('');
  const [joinCode, setJoinCode] = useState('');

  async function loadCompanies() {
    const { data } = await supabase.from('companies').select('*').order('created_at', { ascending: false });
    if (data) {
      setCompanies(data);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const qrs = {};
      for (const c of data) {
        qrs[c.id] = await QRCode.toDataURL(`${origin}/qr/${c.prefix}`, { width: 220, margin: 1 });
      }
      setQrMap(qrs);
    }
  }

  useEffect(() => {
    loadCompanies();
  }, []);

  async function handleAddCompany(e) {
    e.preventDefault();
    const { error } = await supabase.from('companies').insert({
      name: name.trim(),
      prefix: prefix.trim().toUpperCase(),
      join_code: joinCode.trim()
    });
    if (error) alert('등록 오류 (관리자 권한 확인 필요): ' + error.message);
    else {
      setName('');
      setPrefix('');
      setJoinCode('');
      loadCompanies();
    }
  }

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px' }}>
      <h2 style={{ marginTop: 0 }}>시공사 안전팀 관리자 - 협력사 등록 및 40×40mm QR 발급</h2>
      <form onSubmit={handleAddCompany} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '10px', marginBottom: '20px' }}>
        <input placeholder="협력사명 (예: (주)대한건설)" required value={name} onChange={e => setName(e.target.value)} style={{ padding: '10px' }} />
        <input placeholder="접두어 (예: DH)" required value={prefix} onChange={e => setPrefix(e.target.value)} style={{ padding: '10px' }} />
        <input placeholder="가입 인증코드 (예: DH2026)" required value={joinCode} onChange={e => setJoinCode(e.target.value)} style={{ padding: '10px' }} />
        <button type="submit" style={{ padding: '10px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700 }}>등록</button>
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
        {companies.map(c => (
          <div key={c.id} style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>{c.name}</div>
            <div style={{ fontSize: '12px', color: '#475569', margin: '4px 0 10px' }}>접두어: {c.prefix} | 가입코드: <b>{c.join_code}</b></div>
            {qrMap[c.id] && (
              <div style={{ width: '151px', height: '151px', border: '2px solid #0f172a', margin: '0 auto', padding: '6px', boxSizing: 'border-box' }}>
                <div style={{ background: '#0f172a', color: '#fff', fontSize: '9px', fontWeight: 700, padding: '2px 0' }}>특별안전보건교육 확인</div>
                <img src={qrMap[c.id]} alt={c.name} style={{ width: '96px', height: '96px', margin: '4px auto', display: 'block' }} />
                <div style={{ fontSize: '10px', fontWeight: 700 }}>{c.name} ({c.prefix})</div>
              </div>
            )}
            {qrMap[c.id] && (
              <a href={qrMap[c.id]} download={`QR_${c.prefix}_${c.name}.png`} style={{ display: 'inline-block', marginTop: '10px', fontSize: '12px', color: '#2563eb' }}>
                QR 이미지(PNG) 다운로드
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
