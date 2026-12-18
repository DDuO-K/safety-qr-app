'use client';
import { useEffect, useState } from 'react';
import { supabase, EDU_ITEMS } from '../../lib/supabase';

export default function PartnerPage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [workers, setWorkers] = useState([]);
  const [stickerNo, setStickerNo] = useState('');
  const [name, setName] = useState('');
  const [trade, setTrade] = useState('');
  const [selectedEdu, setSelectedEdu] = useState({});

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setUser(data.user);
        loadProfileAndWorkers(data.user.id);
      }
    });
  }, []);

  async function loadProfileAndWorkers(uid) {
    const { data: prof } = await supabase.from('profiles').select('*, companies(*)').eq('id', uid).single();
    if (prof) {
      setProfile(prof);
      if (prof.company_id) {
        const { data: wList } = await supabase.from('workers').select('*').eq('company_id', prof.company_id).order('sticker_no');
        if (wList) setWorkers(wList);
      }
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role: 'partner', join_code: joinCode } }
      });
      if (error) alert('가입 오류: ' + error.message);
      else alert('회원가입이 완료되었습니다. 로그인해 주세요.');
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert('로그인 오류: ' + error.message);
      else {
        setUser(data.user);
        loadProfileAndWorkers(data.user.id);
      }
    }
  }

  async function handleSaveWorker(e) {
    e.preventDefault();
    if (!profile?.company_id) return alert('연결된 협력사 정보가 없습니다.');
    const payload = {
      company_id: profile.company_id,
      sticker_no: stickerNo.trim(),
      name: name.trim(),
      trade: trade.trim(),
      completed_edu: selectedEdu,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from('workers').upsert(payload, { onConflict: 'company_id,sticker_no' });
    if (error) alert('저장 오류: ' + error.message);
    else {
      alert('저장 완료! QR 스캔 화면에 즉시 반영됩니다.');
      setStickerNo('');
      setName('');
      setTrade('');
      setSelectedEdu({});
      loadProfileAndWorkers(user.id);
    }
  }

  function toggleEdu(code) {
    setSelectedEdu(prev => {
      const next = { ...prev };
      if (next[code]) delete next[code];
      else next[code] = new Date().toISOString().slice(0, 10);
      return next;
    });
  }

  if (!user) {
    return (
      <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', maxWidth: '440px', margin: '0 auto' }}>
        <h2 style={{ marginTop: 0 }}>{mode === 'login' ? '협력사 담당자 로그인' : '협력사 담당자 신규 가입'}</h2>
        <form onSubmit={handleAuth}>
          <input type="email" placeholder="이메일 주소" required value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }} />
          <input type="password" placeholder="비밀번호 (6자 이상)" required value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }} />
          {mode === 'signup' && (
            <input type="text" placeholder="시공사에서 발급받은 협력사 가입코드" required value={joinCode} onChange={e => setJoinCode(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }} />
          )}
          <button type="submit" style={{ width: '100%', padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700 }}>
            {mode === 'login' ? '로그인' : '가입하기'}
          </button>
        </form>
        <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} style={{ marginTop: '12px', background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}>
          {mode === 'login' ? '계정이 없으신가요? 협력사 가입코드로 회원가입' : '이미 계정이 있습니다. 로그인'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>{profile?.companies?.name || '협력사'} 특별교육 입력</h2>
        <button onClick={() => { supabase.auth.signOut(); setUser(null); }}>로그아웃</button>
      </div>
      <form onSubmit={handleSaveWorker} style={{ marginTop: '16px', background: '#f8fafc', padding: '16px', borderRadius: '10px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '12px' }}>
          <input placeholder="스티커 번호 (예: DH-001)" required value={stickerNo} onChange={e => setStickerNo(e.target.value)} style={{ padding: '10px' }} />
          <input placeholder="성명 (예: 홍*동)" required value={name} onChange={e => setName(e.target.value)} style={{ padding: '10px' }} />
          <input placeholder="직종 (예: 비계공)" value={trade} onChange={e => setTrade(e.target.value)} style={{ padding: '10px' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '6px', maxHeight: '260px', overflowY: 'auto', marginBottom: '12px' }}>
          {EDU_ITEMS.map(item => {
            const active = !!selectedEdu[item.code];
            return (
              <div
                key={item.code}
                onClick={() => toggleEdu(item.code)}
                style={{
                  padding: '8px',
                  borderRadius: '6px',
                  border: active ? '1px solid #22c55e' : '1px solid #cbd5e1',
                  background: active ? '#dcfce7' : '#fff',
                  color: active ? '#14532d' : '#0f172a',
                  fontWeight: active ? 700 : 400,
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                {active ? '✔ ' : ''}{item.label}
              </div>
            );
          })}
        </div>
        <button type="submit" style={{ padding: '12px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700 }}>
          근로자 교육현황 저장
        </button>
      </form>

      <h3 style={{ marginTop: '20px' }}>소속 근로자 목록 ({workers.length}명)</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr style={{ background: '#f8fafc' }}>
            <th style={{ border: '1px solid #e2e8f0', padding: '8px' }}>스티커 No.</th>
            <th style={{ border: '1px solid #e2e8f0', padding: '8px' }}>성명</th>
            <th style={{ border: '1px solid #e2e8f0', padding: '8px' }}>직종</th>
            <th style={{ border: '1px solid #e2e8f0', padding: '8px' }}>이수 건수</th>
          </tr>
        </thead>
        <tbody>
          {workers.map(w => (
            <tr key={w.id} onClick={() => { setStickerNo(w.sticker_no); setName(w.name); setTrade(w.trade || ''); setSelectedEdu(w.completed_edu || {}); }} style={{ cursor: 'pointer' }}>
              <td style={{ border: '1px solid #e2e8f0', padding: '8px', fontWeight: 700 }}>{w.sticker_no}</td>
              <td style={{ border: '1px solid #e2e8f0', padding: '8px' }}>{w.name}</td>
              <td style={{ border: '1px solid #e2e8f0', padding: '8px' }}>{w.trade}</td>
              <td style={{ border: '1px solid #e2e8f0', padding: '8px' }}>{Object.keys(w.completed_edu || {}).length}건</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
