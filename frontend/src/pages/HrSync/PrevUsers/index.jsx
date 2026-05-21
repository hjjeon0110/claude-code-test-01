import { useState } from 'react'
import styles from './PrevUsers.module.css'

const HR_SYSTEMS = [
  { id:'HR-01', name:'SAP HR', type:'DBMS', desc:'SAP 인사 시스템 (DBMS)', status:'connected' },
  { id:'HR-02', name:'AD 동기화', type:'MS-AD', desc:'Active Directory 동기화', status:'connected' },
  { id:'HR-03', name:'SCIM HR', type:'SCIM', desc:'SCIM 방식 HR', status:'disconnected' },
]

const PREV_DATES = [
  { date:'2026-05-21', label:'오늘', count:1247 },
  { date:'2026-05-20', label:'2026-05-20', count:1245 },
  { date:'2026-05-19', label:'2026-05-19', count:1244 },
  { date:'2026-05-18', label:'2026-05-18', count:1243 },
  { date:'2026-05-17', label:'2026-05-17', count:1240 },
  { date:'2026-05-16', label:'2026-05-16', count:1238 },
  { date:'2026-05-15', label:'2026-05-15', count:1236 },
]

const PREV_USER_DATA = [
  { userId:'jmbyun', userName:'변병윤', dept:'개발팀', title:'선임', status:'재직', changeType:'수정', dataDate:'2026-05-21', email:'jmbyun@example.com', type:'임직원', joinDate:'2025-01-15', updatedAt:'2026-05-21' },
  { userId:'ykim', userName:'김영수', dept:'인프라팀', title:'책임', status:'재직', changeType:'수정', dataDate:'2026-05-21', email:'ykim@example.com', type:'임직원', joinDate:'2024-03-20', updatedAt:'2026-05-21' },
  { userId:'new_emp01', userName:'신입사원김', dept:'개발팀', title:'사원', status:'재직', changeType:'신규', dataDate:'2026-05-21', email:'new@example.com', type:'임직원', joinDate:'2026-05-21', updatedAt:'2026-05-21' },
  { userId:'csim', userName:'심창수', dept:'영업팀', title:'과장', status:'퇴직', changeType:'삭제', dataDate:'2026-05-21', email:'csim@example.com', type:'임직원', joinDate:'2023-07-10', updatedAt:'2026-05-21' },
  { userId:'npark', userName:'박나은', dept:'마케팅팀', title:'대리', status:'재직', changeType:'신규', dataDate:'2026-05-21', email:'npark@example.com', type:'임직원', joinDate:'2026-05-21', updatedAt:'2026-05-21' },
]

const PAGE_SIZE = 10
const INIT_SEARCH = { userId:'', userName:'', dept:'', status:'전체' }

function ChangeTypeTag({ type }) {
  if (type === '신규') return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type === '수정') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  if (type === '삭제') return <span className={`${styles.tag} ${styles.tagRed}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

export default function PrevUsers() {
  const [selectedSys, setSelectedSys] = useState('HR-01')
  const [selectedDate, setSelectedDate] = useState('2026-05-21')
  const [search, setSearch] = useState(INIT_SEARCH)
  const [applied, setApplied] = useState(INIT_SEARCH)
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState(null)

  function handleSearch() { setApplied({ ...search }); setPage(1) }
  function handleReset() { setSearch(INIT_SEARCH); setApplied(INIT_SEARCH); setPage(1) }

  const filtered = PREV_USER_DATA.filter(u => {
    if (applied.userId && !u.userId.includes(applied.userId)) return false
    if (applied.userName && !u.userName.includes(applied.userName)) return false
    if (applied.dept && !u.dept.includes(applied.dept)) return false
    if (applied.status !== '전체' && u.status !== applied.status) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE)

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>HR 동기화 <b>›</b> 전일 데이터 — 사용자</div>
            <div className={styles.cardTitle}>전일 데이터 — 사용자</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>HR 시스템 선택</span>
          {HR_SYSTEMS.map(s => (
            <div key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => setSelectedSys(s.id)}
            >
              <span className={`${styles.statusDot} ${s.status === 'connected' ? styles.dotGreen : styles.dotGray}`} />
              {s.name}
              <span className={styles.sysTypeBadge}>{s.type}</span>
            </div>
          ))}
        </div>

        <div className={styles.splitArea}>
          {/* date tree */}
          <div className={styles.dateTree}>
            <div className={styles.dateTreeHead}>날짜 선택</div>
            {PREV_DATES.map(d => (
              <div key={d.date}
                className={`${styles.dateTreeItem} ${selectedDate === d.date ? styles.dateTreeItemActive : ''}`}
                onClick={() => { setSelectedDate(d.date); setSelectedUser(null); setPage(1) }}
              >
                <div className={styles.dateLabel}>
                  <span>{d.label}</span>
                  <span className={styles.dateCount}>{d.count.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* main content */}
          <div className={styles.mainContent}>
            <div className={styles.contentTop}>
              <div className={styles.tableArea}>
                {/* search */}
                <div className={styles.searchWrap}>
                  <span className={styles.sLabel}>사용자 ID</span>
                  <input className={styles.sInput} value={search.userId} onChange={e => setSearch(p => ({ ...p, userId: e.target.value }))} placeholder="사용자 ID" style={{ width:100 }} />
                  <span className={styles.sLabel}>사용자명</span>
                  <input className={styles.sInput} value={search.userName} onChange={e => setSearch(p => ({ ...p, userName: e.target.value }))} placeholder="이름" style={{ width:90 }} />
                  <span className={styles.sLabel}>부서명</span>
                  <input className={styles.sInput} value={search.dept} onChange={e => setSearch(p => ({ ...p, dept: e.target.value }))} placeholder="부서명" style={{ width:90 }} />
                  <span className={styles.sLabel}>상태</span>
                  <select className={styles.sInput} value={search.status} onChange={e => setSearch(p => ({ ...p, status: e.target.value }))} style={{ width:80 }}>
                    {['전체','재직','휴직','퇴직'].map(o => <option key={o}>{o}</option>)}
                  </select>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
                    <i className="fa-solid fa-magnifying-glass" /> 검색
                  </button>
                  <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>초기화</button>
                </div>

                <div className={styles.resultRow}>
                  <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건 · 기준일: <strong>{selectedDate}</strong></div>
                </div>

                <div className={styles.tblWrap}>
                  <table className={styles.tbl}>
                    <thead>
                      <tr>
                        <th>사용자 ID</th>
                        <th>사용자명</th>
                        <th>부서명</th>
                        <th>직책</th>
                        <th>상태</th>
                        <th>변경 유형</th>
                        <th>데이터 기준일</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.length === 0
                        ? <tr><td colSpan={7} className={styles.tblEmpty}>데이터 없음</td></tr>
                        : rows.map(u => (
                          <tr key={u.userId}
                            className={selectedUser?.userId === u.userId ? styles.rowSelected : ''}
                            onClick={() => setSelectedUser(prev => prev?.userId === u.userId ? null : u)}
                          >
                            <td style={{ fontFamily:'monospace', fontSize:11 }}>{u.userId}</td>
                            <td style={{ fontWeight:600 }}>{u.userName}</td>
                            <td>{u.dept}</td>
                            <td>{u.title}</td>
                            <td>
                              <span className={`${styles.tag} ${u.status === '재직' ? styles.tagGreen : u.status === '퇴직' ? styles.tagRed : styles.tagOrange}`}>
                                <span className={styles.dot}/>{u.status}
                              </span>
                            </td>
                            <td><ChangeTypeTag type={u.changeType} /></td>
                            <td style={{ fontSize:11, color:'#b0b0b0' }}>{u.dataDate}</td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className={styles.paging}>
                    <div className={styles.pagingInfo}>{(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, filtered.length)} / {filtered.length}건</div>
                    <div className={styles.pagingGroup}>
                      <button className={styles.pg} onClick={() => setPage(1)} disabled={page===1}>«</button>
                      <button className={styles.pg} onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}>‹</button>
                      {Array.from({ length: totalPages },(_,i) => i+1).map(p => (
                        <button key={p} className={`${styles.pg} ${p===page ? styles.pgOn : ''}`} onClick={() => setPage(p)}>{p}</button>
                      ))}
                      <button className={styles.pg} onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}>›</button>
                      <button className={styles.pg} onClick={() => setPage(totalPages)} disabled={page===totalPages}>»</button>
                    </div>
                    <div style={{ width:80 }} />
                  </div>
                )}
              </div>

              {/* detail panel */}
              {selectedUser && (
                <div className={styles.detailPanel}>
                  <div className={styles.detailHead}>
                    <div className={styles.detailTitle}>{selectedUser.userName}</div>
                    <button className={styles.detailClose} onClick={() => setSelectedUser(null)}>
                      <i className="fa-solid fa-xmark" />
                    </button>
                  </div>
                  <div className={styles.detailBody}>
                    <div className={styles.detailSection}>
                      <div className={styles.detailSectionTitle}>기본 정보</div>
                      {[
                        { k:'사용자 ID', v:selectedUser.userId },
                        { k:'사용자명', v:selectedUser.userName },
                        { k:'부서명', v:selectedUser.dept },
                        { k:'직책', v:selectedUser.title },
                        { k:'이메일', v:selectedUser.email },
                      ].map(item => (
                        <div className={styles.detailRow} key={item.k}>
                          <span className={styles.detailKey}>{item.k}</span>
                          <span className={styles.detailVal}>{item.v}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.detailSection}>
                      <div className={styles.detailSectionTitle}>상세 정보</div>
                      {[
                        { k:'재직상태', v:selectedUser.status },
                        { k:'사용자 타입', v:selectedUser.type },
                        { k:'입사일', v:selectedUser.joinDate },
                        { k:'수정일', v:selectedUser.updatedAt },
                      ].map(item => (
                        <div className={styles.detailRow} key={item.k}>
                          <span className={styles.detailKey}>{item.k}</span>
                          <span className={styles.detailValRo}>{item.v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
