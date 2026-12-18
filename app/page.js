'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const EDU_ITEMS = [
  { no: '1', name: '고압실 내 작업' },
  { no: '2', name: '아세틸렌·가스용접' },
  { no: '3', name: '밀폐·습한장소 용접' },
  { no: '4', name: '폭발·인화성물질 취급' },
  { no: '5', name: 'LPG·수소 가스장치' },
  { no: '6', name: '화학설비 반응·세척' },
  { no: '7', name: '화학설비 탱크 내' },
  { no: '8', name: '호퍼·저장탱크 내부' },
  { no: '9', name: '건조설비 가열·건조' },
  { no: '10', name: '집재장치 조립·운반' },
  { no: '11', name: '동력 프레스(5대 이상)' },
  { no: '12', name: '목재가공기계(5대 이상)' },
  { no: '13', name: '하역기계(5대 이상)' },
  { no: '14', name: '크레인·호이스트' },
  { no: '15', name: '건설용 리프트·곤돌라' },
  { no: '16', name: '주물 및 단조작업' },
  { no: '17', name: '75V 이상 정전·활선' },
  { no: '18', name: '콘크리트 파쇄기(2m↑)' },
  { no: '19', name: '지반 굴착(2m↑)' },
  { no: '20', name: '흙막이 지보공·동바리' },
  { no: '21', name: '터널 굴착·거푸집' },
  { no: '22', name: '암석 굴착(2m↑)' },
  { no: '23', name: '물건 적재·붕괴(2m↑)' },
  { no: '24', name: '선박 하역·이동' },
  { no: '25', name: '거푸집 동바리 조립·해체' },
  { no: '26', name: '비계 조립·해체·변경' },
  { no: '27', name: '철골·금속부재(5m↑)' },
  { no: '28', name: '목조건축 지붕·외벽(5m↑)' },
  { no: '29', name: '콘크리트 구조물 해체(2m↑)' },
  { no: '30', name: '타워크레인 설치·해체' },
  { no: '31', name: '보일러 설치·취급' },
  { no: '32', name: '압력용기 설치·취급' },
  { no: '33', name: '방사선 업무' },
  { no: '34', name: '밀폐공간 작업' },
  { no: '35', name: '허가·관리대상 유해물질' },
  { no: '37', name: '석면해체·제거' },
  { no: '38', name: '가연물 화재위험작업' },
  { no: '39', name: '타워크레인 신호업무' },
  { no: '특수', name: '특수형태근로종사자' }
];

export default function Home() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [showAuth, setShowAuth] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [joinCode, setJoinCode] = useState('');

  const [newCompName, setNewCompName] = useState('');
  const [newCompPrefix, setNewCompPrefix] = useState('');
  const [newCompCode, setNewCompCode] = useState('');

  const [newStickerNo, setNewStickerNo] = useState('');
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerTrade, setNewWorkerTrade] = useState('');
  const [editingWorker, setEditingWorker] = useState(null);

  useEffect(() => {
    initApp();
  }, []);

  async function initApp() {
    try {
      setLoading(true);
      const { data: compData } = await supabase
        .from('companies')
        .select('*')
        .order('created_at', { ascending: true });
      const safeComps = Array.isArray(compData) ? compData : [];
      setCompanies(safeComps);

      const urlParams = new URLSearchParams(window.location.search);
      const qComp = urlParams.get('company');

      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user || null;
      setUser(currentUser);

      if (currentUser) {
        const { data: profData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .maybeSingle();
        setProfile(profData || { role: 'partner', email: currentUser.email });
        if (profData?.company_id) {
          setSelectedCompanyId(profData.company_id);
          await loadWorkers(profData.company_id);
        } else if (safeComps.length > 0) {
          setSelectedCompanyId(safeComps[0].id);
          await loadWorkers(safeComps[0].id);
        }
      } else {
        const targetId = qComp || (safeComps.length > 0 ? safeComps[0].id : '');
        if (targetId) {
          setSelectedCompanyId(targetId);
          await loadWorkers(targetId);
        }
      }
    } catch (err) {
      console.error('Init error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadWorkers(companyId) {
    if (!companyId) return;
    const { data } = await supabase
      .from('workers')
      .select('*')
      .eq('company_id', companyId)
      .order('sticker_no', { ascending: true });
    setWorkers(Array.isArray(data) ? data : []);
  }

  async function handleAuth(e) {
    e.preventDefault();
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { role: 'partner', join_code: joinCode.trim() } }
      });
      if (error) return alert('가입 오류: ' + error.message);
      alert('가입 완료! 로그인해 주세요.');
      setIsSignUp(false);
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      if (error) return alert('로그인 오류: ' + error.message);
      setShowAuth(false);
      await initApp();
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    await initApp();
  }

  async function handleAddCompany(e) {
    e.preventDefault();
    if (!newCompName || !newCompPrefix || !newCompCode) {
      return alert('모든 칸을 입력하세요.');
    }
    const { error } = await supabase.from('companies').insert({
      name: newCompName.trim(),
      prefix: newCompPrefix.trim().toUpperCase(),
      join_code: newCompCode.trim()
    });
    if (error) return alert('등록 오류: ' + error.message);
    setNewCompName('');
    setNewCompPrefix('');
    setNewCompCode('');
    await initApp();
    alert('협력사가 등록되었습니다.');
  }

  async function handleAddWorker(e) {
    e.preventDefault();
    if (!selectedCompanyId || !newStickerNo || !newWorkerName) {
      return alert('스티커번호와 성명을 입력하세요.');
    }
    const { error } = await supabase.from('workers').insert({
      company_id: selectedCompanyId,
      sticker_no: newStickerNo.trim().toUpperCase(),
      name: newWorkerName.trim(),
      trade: newWorkerTrade.trim(),
      completed_edu: {}
    });
    if (error) return alert('근로자 추가 오류: ' + error.message);
    setNewStickerNo('');
    setNewWorkerName('');
    setNewWorkerTrade('');
    await loadWorkers(selectedCompanyId);
  }

  async function toggleEdu(worker, eduNo) {
    const currentEdu =
      worker.completed_edu && typeof worker.completed_edu === 'object'
        ? { ...worker.completed_edu }
        : {};
    const today = new Date().toISOString().slice(0, 10);
    if (currentEdu[eduNo]) {
      delete currentEdu[eduNo];
    } else {
      currentEdu[eduNo] = today;
    }
    const { error } = await supabase
      .from('workers')
      .update({ completed_edu: currentEdu, updated_at: new Date().toISOString() })
      .eq('id', worker.id);
    if (error) return alert('수정 오류: ' + error.message);
    const updated = { ...worker, completed_edu: currentEdu };
    setEditingWorker(updated);
    setWorkers(workers.map(w => (w.id === worker.id ? updated : w)));
  }

  const currentCompany = companies.find(c => c.id === selectedCompanyId);
  const qrTargetUrl =
    typeof window !== 'undefined' && selectedCompanyId
      ? `${window.location.origin}/?company=${selectedCompanyId}`
      : '';
  const qrImageUrl = qrTargetUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrTargetUrl)}`
    : '';

  const filteredWorkers = workers.filter(
    w =>
      (w.sticker_no || '').toLowerCase().includes(search.toLowerCase()) ||
      (w.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (w.trade || '').toLowerCase().includes(search.toLowerCase())
  );

  const canEdit = Boolean(
    user && (profile?.role === 'admin' || profile?.company_id === selectedCompanyId)
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 font-medium">
        데이터 불러오는 중...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="bg-slate-900 text-white px-4 py-3 shadow sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-base sm:text-lg">안전모 특별교육 QR 현황판</h1>
            <p className="text-xs text-slate-300">
              {profile?.role === 'admin'
                ? '시공사 최고 관리자 모드'
                : user
                ? '협력사 담당자 모드'
                : '현장 QR 조회 모드'}
            </p>
          </div>
          <div>
            {user ? (
              <button
                onClick={handleLogout}
                className="bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded text-xs font-medium"
              >
                로그아웃
              </button>
            ) : (
              <button
                onClick={() => setShowAuth(!showAuth)}
                className="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded text-xs font-semibold"
              >
                관리자·협력사 로그인
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-6">
        {showAuth && !user && (
          <div className="bg-white p-5 rounded-xl shadow border border-slate-200 max-w-md mx-auto">
            <h2 className="font-bold text-lg mb-3">
              {isSignUp ? '협력사 회원가입' : '로그인'}
            </h2>
            <form onSubmit={handleAuth} className="space-y-3">
              <input
                type="email"
                placeholder="이메일"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="password"
                placeholder="비밀번호 (6자 이상)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
              {isSignUp && (
                <input
                  type="text"
                  placeholder="시공사 발급 가입코드 (예: DH2026)"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value)}
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              )}
              <button
                type="submit"
                className="w-full bg-slate-900 text-white py-2 rounded-lg text-sm font-semibold"
              >
                {isSignUp ? '가입하기' : '로그인'}
              </button>
            </form>
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="mt-3 text-xs text-emerald-700 underline w-full text-center"
            >
              {isSignUp
                ? '이미 계정이 있나요? 로그인'
                : '처음이신가요? 협력사 가입코드로 회원가입'}
            </button>
          </div>
        )}

        {profile?.role === 'admin' && (
          <section className="bg-white p-4 rounded-xl shadow border border-slate-200 space-y-4">
            <h2 className="font-bold text-base text-slate-800">
              시공사 관리자: 신규 협력사 등록
            </h2>
            <form onSubmit={handleAddCompany} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="협력사명 (예: (주)대한건설)"
                value={newCompName}
                onChange={e => setNewCompName(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="스티커 접두어 (예: DH)"
                value={newCompPrefix}
                onChange={e => setNewCompPrefix(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="가입 인증코드 (예: DH2026)"
                value={newCompCode}
                onChange={e => setNewCompCode(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-semibold"
              >
                협력사 등록
              </button>
            </form>

            {companies.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b">
                      <th className="p-2">협력사명</th>
                      <th className="p-2">접두어</th>
                      <th className="p-2">가입코드</th>
                      <th className="p-2">QR 조회 주소</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.map(c => (
                      <tr key={c.id} className="border-b">
                        <td className="p-2 font-semibold">{c.name}</td>
                        <td className="p-2">{c.prefix}</td>
                        <td className="p-2 font-mono text-emerald-700 font-bold">{c.join_code}</td>
                        <td className="p-2 text-slate-500">/?company={c.id.slice(0, 8)}...</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <section className="bg-white p-4 rounded-xl shadow border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-auto flex-1 space-y-2">
            <label className="block text-xs font-semibold text-slate-500">
              조회 중인 협력사
            </label>
            <select
              value={selectedCompanyId}
              onChange={async e => {
                setSelectedCompanyId(e.target.value);
                await loadWorkers(e.target.value);
              }}
              disabled={profile?.role === 'partner'}
              className="w-full sm:w-72 border rounded-lg px-3 py-2 text-sm font-bold bg-white"
            >
              {companies.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.prefix})
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="스티커 번호(DH-001) 또는 성명 검색..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {qrImageUrl && currentCompany && (
            <div className="flex flex-col items-center bg-slate-50 p-3 rounded-lg border border-slate-200 shrink-0">
              <img src={qrImageUrl} alt="협력사 QR코드" className="w-28 h-28" />
              <span className="text-xs font-bold mt-1">{currentCompany.name}</span>
              <span className="text-[11px] text-slate-500">안전모 부착용 QR (40×40mm)</span>
              <a
                href={qrImageUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 text-[11px] text-emerald-700 underline"
              >
                QR 원본 이미지 열기
              </a>
            </div>
          )}
        </section>

        {canEdit && (
          <section className="bg-white p-4 rounded-xl shadow border border-slate-200">
            <h2 className="font-bold text-sm mb-3">
              근로자 신규 추가 ({currentCompany?.name})
            </h2>
            <form onSubmit={handleAddWorker} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder={`스티커번호 (예: ${currentCompany?.prefix || 'DH'}-001)`}
                value={newStickerNo}
                onChange={e => setNewStickerNo(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="성명 (예: 홍*동)"
                value={newWorkerName}
                onChange={e => setNewWorkerName(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="직종 (예: 비계공)"
                value={newWorkerTrade}
                onChange={e => setNewWorkerTrade(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-emerald-600 text-white rounded-lg px-4 py-2 text-sm font-semibold"
              >
                근로자 등록
              </button>
            </form>
          </section>
        )}

        <section className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-sm text-slate-700">
              등록 근로자 총 {filteredWorkers.length}명
            </h3>
          </div>

          {filteredWorkers.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
              등록된 근로자 이수 내역이 없습니다.
            </div>
          ) : (
            filteredWorkers.map(w => {
              const eduObj =
                w.completed_edu && typeof w.completed_edu === 'object'
                  ? w.completed_edu
                  : {};
              const completedKeys = Object.keys(eduObj);
              return (
                <div
                  key={w.id}
                  className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-slate-900 text-white text-xs font-bold px-2 py-0.5 rounded">
                        {w.sticker_no}
                      </span>
                      <span className="font-bold text-base">{w.name}</span>
                      <span className="text-xs text-slate-500">{w.trade}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {completedKeys.length === 0 ? (
                        <span className="text-xs text-slate-400">이수된 특별교육 없음</span>
                      ) : (
                        completedKeys.map(k => {
                          const found = EDU_ITEMS.find(item => item.no === k);
                          return (
                            <span
                              key={k}
                              className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-semibold px-2 py-0.5 rounded-full"
                            >
                              {k}.{found ? found.name : k} ({eduObj[k]})
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      onClick={() => setEditingWorker(w)}
                      className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0"
                    >
                      교육 체크/수정
                    </button>
                  )}
                </div>
              );
            })
          )}
        </section>
      </main>

      {editingWorker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-bold text-base">
                [{editingWorker.sticker_no}] {editingWorker.name} - 특별교육 체크 (클릭 시 연두색 반영)
              </h3>
              <button
                onClick={() => setEditingWorker(null)}
                className="text-slate-500 font-bold text-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EDU_ITEMS.map(item => {
                const doneDate = editingWorker.completed_edu?.[item.no];
                return (
                  <button
                    key={item.no}
                    onClick={() => toggleEdu(editingWorker, item.no)}
                    className={`text-left p-2.5 rounded-lg border text-xs flex justify-between items-center transition ${
                      doneDate
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      {item.no}. {item.name}
                    </span>
                    <span>{doneDate ? `✓ ${doneDate}` : '미이수'}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-3 border-t text-right">
              <button
                onClick={() => setEditingWorker(null)}
                className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                완료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
