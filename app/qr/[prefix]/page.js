'use client';
import { useEffect, useState } from 'react';
import { supabase, EDU_ITEMS } from '../../../lib/supabase';

export default function QrCompanyPage({ params }) {
  const prefix = decodeURIComponent(params.prefix || '').toUpperCase();
  const [company, setCompany] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      const { data: comp } = await supabase.from('companies').select('*').eq('prefix', prefix).single();
      if (comp) {
        setCompany(comp);
        const { data: wList } = await supabase.from('workers').select('*').eq('company_id', comp.id).order('sticker_no');
        if (wList) setWorkers(wList);
      }
    }
    load();
  }, [prefix]);

  const filtered = workers.filter(w =>
    !search.trim() ||
    w.sticker_no.toLowerCase().includes(search.toLowerCase()) ||
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px' }}>
      <h2 style={{ marginTop: 0 }}>{company ? `${company.name} (${company.prefix}) 특별교육 이수현황` : `협력사 조회 (${prefix})`}</h2>
      <input
        type="text"
        placeholder="스티커 번호(예: DH-001) 또는 성명 빠른 검색"
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '15px', marginBottom: '16px', boxSizing: 'border-box' }}
      />
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr style={{ background: '#f8fafc' }}>
            <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'left' }}>스티커 No.</th>
            <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'left' }}>성명</th>
            <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'left' }}>직종</th>
            <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'left' }}>이수 특별교육</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(w => {
            const codes = Object.keys(w.completed_edu || {});
            return (
              <tr key={w.id}>
                <td style={{ border: '1px solid #e2e8f0', padding: '10px', fontWeight: 700 }}>{w.sticker_no}</td>
                <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{w.name}</td>
                <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{w.trade || '-'}</td>
                <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>
                  {codes.length === 0 ? <span style={{ color: '#94a3b8' }}>미이수</span> : codes.map(code => {
                    const item = EDU_ITEMS.find(i => i.code === code);
                    return (
                      <span key={code} style={{ display: 'inline-block', background: '#dcfce7', color: '#166534', border: '1px solid #86efac', padding: '2px 7px', borderRadius: '6px', margin: '2px', fontWeight: 600 }}>
                        {item ? item.label : code}
                      </span>
                    );
                  })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
