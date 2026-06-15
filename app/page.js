'use client';
import './globals.css';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [data, setData] = useState({ drafts: [], approved: [], logs: [], token: {} });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [toast, setToast] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/items', { cache: 'no-store' });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
    } catch (e) {
      showToast('불러오기 실패: ' + e.message, true);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  function showToast(msg, err) {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 3500);
  }

  async function act(url, name, label) {
    setBusy(name + url);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      showToast(`${label} 완료: ${name}` + (json.ids ? ` (id ${json.ids.length}건)` : ''));
      await load();
    } catch (e) {
      showToast(`${label} 실패: ${e.message}`, true);
    } finally {
      setBusy(null);
    }
  }

  const t = data.token || {};

  return (
    <div className="wrap">
      <header className="top">
        <h1>📣 SNS 마케팅 운영 대시보드</h1>
        {t.hasToken && t.hasUser
          ? <span className="badge ok">Threads 연결됨</span>
          : <span className="badge warn">토큰 미설정 (TOKEN_SETUP.md)</span>}
      </header>
      <p className="sub">초안 검토 → 승인 → 발행. 발행은 approved 큐에 있는 것만 가능합니다.</p>

      <div className="cols">
        {/* 초안 */}
        <section className="panel">
          <h2>📝 초안 (drafts) <span className="count">{data.drafts.length}</span></h2>
          {!loading && data.drafts.length === 0 && <p className="empty">초안이 없습니다. content-draft 스킬로 생성하세요.</p>}
          {data.drafts.map((d) => (
            <div className="card" key={d.name}>
              <div className="meta">{d.name} · {d.meta.angle || '-'}</div>
              <div className="text">{d.body}</div>
              <div className="row">
                <button className="approve" disabled={busy} onClick={() => act('/api/approve', d.name, '승인')}>
                  ✓ 승인 → approved
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* 승인 큐 */}
        <section className="panel">
          <h2>✅ 발행 큐 (approved) <span className="count">{data.approved.length}</span></h2>
          {!loading && data.approved.length === 0 && <p className="empty">승인된 글이 없습니다.</p>}
          {data.approved.map((d) => (
            <div className="card" key={d.name}>
              <div className="meta">{d.name} · {d.meta.angle || '-'}</div>
              <div className="text">{d.body}</div>
              <div className="row">
                <button
                  className="primary"
                  disabled={busy || !(t.hasToken && t.hasUser)}
                  title={t.hasToken ? '' : '토큰 미설정'}
                  onClick={() => act('/api/publish', d.name, '발행')}
                >
                  🚀 Threads 발행
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* 로그 */}
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>📊 발행 로그 <span className="count">{data.logs.length}</span></h2>
        {!loading && data.logs.length === 0 && <p className="empty">발행 이력이 없습니다.</p>}
        {data.logs.map((l, i) => (
          <div className="log" key={i}>
            {l.at || '?'} · {l.type || '?'} · {l.file || l.text || ''} {l.ids ? `→ ${l.ids.join(', ')}` : ''}
          </div>
        ))}
      </section>

      <div className="row" style={{ marginTop: 16 }}>
        <button className="ghost" onClick={load} disabled={loading}>↻ 새로고침</button>
      </div>

      {toast && <div className={'toast' + (toast.err ? ' err' : '')}>{toast.msg}</div>}
    </div>
  );
}
