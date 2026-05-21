import { useState } from 'react'
import styles from './ApiToken.module.css'

const ADMINS = [
  { id:'admin',     name:'시스템관리자', grade:'최고관리자' },
  { id:'btkim',     name:'김병태',       grade:'최고관리자' },
  { id:'swkwon',    name:'권수완',       grade:'중간관리자' },
  { id:'jhshin',    name:'신재호',       grade:'중간관리자' },
  { id:'monitor01', name:'모니터담당자', grade:'일반관리자' },
]

const INIT_HISTORY = {
  admin: [
    { no:1, desc:'모니터링 API 연동', validity:'30일', issuedAt:'2026-04-21 10:00', expiresAt:'2026-05-21 10:00', status:'만료됨' },
    { no:2, desc:'배치 처리 시스템', validity:'무제한', issuedAt:'2026-05-01 09:00', expiresAt:'-', status:'유효' },
  ],
  btkim: [
    { no:1, desc:'개발 테스트용', validity:'7일', issuedAt:'2026-05-15 14:00', expiresAt:'2026-05-22 14:00', status:'유효' },
  ],
  swkwon: [],
  jhshin: [],
  monitor01: [],
}

function statusTag(status) {
  if (status==='유효')   return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>유효</span>
  if (status==='만료됨') return <span className={`${styles.tag} ${styles.tagGray}`}><span className={styles.dot}/>만료됨</span>
  if (status==='폐기됨') return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>폐기됨</span>
  return null
}

function calcExpiry(validity) {
  if (validity==='무제한') return '-'
  const days = parseInt(validity)
  const d = new Date('2026-05-21')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0,10) + ' 09:00'
}

function genToken() {
  return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
    btoa(JSON.stringify({sub:'admin',iat:Date.now()})).replace(/=/g,'') +
    '.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
}

export default function SystemApiToken() {
  const [history, setHistory] = useState(INIT_HISTORY)
  const [selectedId, setSelectedId] = useState(null)
  const [desc,     setDesc]     = useState('')
  const [validity, setValidity] = useState('30일')
  const [issued,   setIssued]   = useState(null)

  function handleIssue() {
    if (!selectedId) { alert('관리자를 선택해주세요.'); return }
    const token = genToken()
    setIssued(token)
    const newEntry = {
      no: (history[selectedId]?.length || 0) + 1,
      desc: desc || '(설명 없음)',
      validity,
      issuedAt: '2026-05-21 09:00',
      expiresAt: calcExpiry(validity),
      status: '유효',
    }
    setHistory(prev => ({
      ...prev,
      [selectedId]: [...(prev[selectedId]||[]), newEntry],
    }))
    alert('토큰이 발급되었습니다.')
  }

  function handleReissue(adminId, no) {
    const token = genToken()
    setIssued(token)
    setHistory(prev => ({
      ...prev,
      [adminId]: prev[adminId].map(h => h.no===no ? { ...h, issuedAt:'2026-05-21 09:00', expiresAt:calcExpiry(h.validity), status:'유효' } : h),
    }))
    alert('재발급되었습니다.')
  }

  function handleRevoke(adminId, no) {
    if (!window.confirm('토큰을 폐기하시겠습니까?')) return
    setHistory(prev => ({
      ...prev,
      [adminId]: prev[adminId].map(h => h.no===no ? { ...h, status:'폐기됨', expiresAt:'2026-05-21 09:00' } : h),
    }))
  }

  function handleCopy() {
    if (!issued) return
    navigator.clipboard.writeText(issued).then(()=>alert('복사되었습니다.'))
  }

  const curHistory = selectedId ? (history[selectedId] || []) : []

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>API 토큰 관리</b></div>
            <div className={styles.cardTitle}>API 토큰 관리</div>
          </div>
        </div>
        <div className={styles.body}>
          {/* Left admin list */}
          <div className={styles.adminList}>
            {ADMINS.map(a => (
              <div
                key={a.id}
                className={`${styles.adminItem}${selectedId===a.id?' '+styles.adminItemSelected:''}`}
                onClick={()=>{ setSelectedId(a.id); setIssued(null) }}
              >
                <div className={styles.adminName}>{a.name}</div>
                <div className={styles.adminId}>{a.id} · {a.grade}</div>
              </div>
            ))}
          </div>

          {/* Right area */}
          {!selectedId ? (
            <div className={styles.noSelect}>
              <span><i className="fa-solid fa-arrow-left" style={{marginRight:6}}/>관리자를 선택하세요.</span>
            </div>
          ) : (
            <div className={styles.rightArea}>
              {/* Issue area */}
              <div className={styles.issueArea}>
                <div className={styles.issueTitle}>토큰 발급</div>
                <div className={styles.issueRow}>
                  <span className={styles.issueLabel}>토큰 설명</span>
                  <input className={styles.issueInput} value={desc} onChange={e=>setDesc(e.target.value)} placeholder="용도를 간략히 입력하세요" />
                </div>
                <div className={styles.issueRow}>
                  <span className={styles.issueLabel}>만료 기간</span>
                  <select className={styles.issueSelect} value={validity} onChange={e=>setValidity(e.target.value)}>
                    <option>1일</option>
                    <option>7일</option>
                    <option>30일</option>
                    <option>90일</option>
                    <option>무제한</option>
                  </select>
                </div>
                <div className={styles.issueActions}>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleIssue}>
                    <i className="fa-solid fa-key"/>토큰 발급
                  </button>
                </div>
                {issued && (
                  <>
                    <div className={styles.tokenLabel}>발급된 토큰:</div>
                    <div className={styles.tokenBox}>
                      {issued}
                      <button
                        className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm} ${styles.tokenCopyBtn}`}
                        style={{background:'rgba(255,255,255,.15)',color:'#86efac',border:'1px solid rgba(255,255,255,.2)'}}
                        onClick={handleCopy}
                      >
                        <i className="fa-solid fa-copy"/>복사
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* History area */}
              <div className={styles.historyArea}>
                <div className={styles.historyTitle}>토큰 발급 이력</div>
                {curHistory.length === 0 ? (
                  <div className={styles.emptyMsg}>발급된 토큰 이력이 없습니다.</div>
                ) : (
                  <div className={styles.tblWrap}>
                    <table className={styles.tbl}>
                      <thead>
                        <tr>
                          <th>번호</th>
                          <th>설명</th>
                          <th>만료기간</th>
                          <th>발급일시</th>
                          <th>만료일시</th>
                          <th>상태</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {curHistory.map(h => (
                          <tr key={h.no}>
                            <td>{h.no}</td>
                            <td>{h.desc}</td>
                            <td>{h.validity}</td>
                            <td>{h.issuedAt}</td>
                            <td>{h.expiresAt}</td>
                            <td>{statusTag(h.status)}</td>
                            <td>
                              <div className={styles.btnGroup}>
                                <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>handleReissue(selectedId,h.no)}>재발급</button>
                                {h.status !== '폐기됨' && (
                                  <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleRevoke(selectedId,h.no)}>폐기</button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
