import { useState } from 'react'
import styles from './PrevOrg.module.css'

const HR_SYSTEMS = [
  { id:'HR-01', name:'SAP HR', type:'DBMS', desc:'SAP 인사 시스템 (DBMS)', status:'connected' },
  { id:'HR-02', name:'AD 동기화', type:'MS-AD', desc:'Active Directory 동기화', status:'connected' },
  { id:'HR-03', name:'SCIM HR', type:'SCIM', desc:'SCIM 방식 HR', status:'disconnected' },
]

const PREV_DATES = [
  { date:'2026-05-21', label:'오늘', count:12 },
  { date:'2026-05-20', label:'2026-05-20', count:11 },
  { date:'2026-05-19', label:'2026-05-19', count:11 },
  { date:'2026-05-18', label:'2026-05-18', count:10 },
  { date:'2026-05-17', label:'2026-05-17', count:10 },
  { date:'2026-05-16', label:'2026-05-16', count:10 },
  { date:'2026-05-15', label:'2026-05-15', count:10 },
]

const PREV_ORG_DATA = [
  { deptCode:'DEV', deptName:'개발팀', parentDept:'전체', userCount:4, status:'활성', changeType:'수정', dataDate:'2026-05-21', createdAt:'2023-01-01', updatedAt:'2026-05-21' },
  { deptCode:'INFRA', deptName:'인프라팀', parentDept:'전체', userCount:2, status:'활성', changeType:'신규', dataDate:'2026-05-21', createdAt:'2026-05-21', updatedAt:'2026-05-21' },
  { deptCode:'SALES', deptName:'영업팀', parentDept:'전체', userCount:2, status:'활성', changeType:'수정', dataDate:'2026-05-21', createdAt:'2023-01-01', updatedAt:'2026-05-21' },
  { deptCode:'OLD_DEPT', deptName:'구부서', parentDept:'전체', userCount:0, status:'비활성', changeType:'삭제', dataDate:'2026-05-21', createdAt:'2022-01-01', updatedAt:'2026-05-21' },
]

const PAGE_SIZE = 10
const INIT_SEARCH = { deptCode:'', deptName:'', status:'전체' }

function ChangeTypeTag({ type }) {
  if (type === '신규') return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type === '수정') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  if (type === '삭제') return <span className={`${styles.tag} ${styles.tagRed}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

export default function PrevOrg() {
  const [selectedSys, setSelectedSys] = useState('HR-01')
  const [selectedDate, setSelectedDate] = useState('2026-05-21')
  const [search, setSearch] = useState(INIT_SEARCH)
  const [applied, setApplied] = useState(INIT_SEARCH)
  const [page, setPage] = useState(1)
  const [selectedOrg, setSelectedOrg] = useState(null)

  function handleSearch() { setApplied({ ...search }); setPage(1) }
  function handleReset() { setSearch(INIT_SEARCH); setApplied(INIT_SEARCH); setPage(1) }

  const filtered = PREV_ORG_DATA.filter(o => {
    if (applied.deptCode && !o.deptCode.includes(applied.deptCode)) return false
    if (applied.deptName && !o.deptName.includes(applied.deptName)) return false
    if (applied.status !== '전체' && o.status !== applied.status) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE)

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>HR 동기화 <b>›</b> 전일 데이터 — 조직/부서</div>
            <div className={styles.cardTitle}>전일 데이터 — 조직/부서</div>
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
                onClick={() => { setSelectedDate(d.date); setSelectedOrg(null); setPage(1) }}
              >
                <div className={styles.dateLabel}>
                  <span>{d.label}</span>
                  <span className={styles.dateCount}>{d.count}</span>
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
                  <span className={styles.sLabel}>부서 코드</span>
                  <input className={styles.sInput} value={search.deptCode} onChange={e => setSearch(p => ({ ...p, deptCode: e.target.value }))} placeholder="부서 코드" style={{ width:100 }} />
                  <span className={styles.sLabel}>부서명</span>
                  <input className={styles.sInput} value={search.deptName} onChange={e => setSearch(p => ({ ...p, deptName: e.target.value }))} placeholder="부서명" style={{ width:100 }} />
                  <span className={styles.sLabel}>상태</span>
                  <select className={styles.sInput} value={search.status} onChange={e => setSearch(p => ({ ...p, status: e.target.value }))} style={{ width:80 }}>
                    {['전체','활성','비활성'].map(o => <option key={o}>{o}</option>)}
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
                        <th>부서 코드</th>
                        <th>부서명</th>
                        <th>상위 부서</th>
                        <th>사용자 수</th>
                        <th>상태</th>
                        <th>변경 유형</th>
                        <th>데이터 기준일</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.length === 0
                        ? <tr><td colSpan={7} className={styles.tblEmpty}>데이터 없음</td></tr>
                        : rows.map(o => (
                          <tr key={o.deptCode}
                            className={selectedOrg?.deptCode === o.deptCode ? styles.rowSelected : ''}
                            onClick={() => setSelectedOrg(prev => prev?.deptCode === o.deptCode ? null : o)}
                          >
                            <td style={{ fontFamily:'monospace', fontSize:11 }}>{o.deptCode}</td>
                            <td style={{ fontWeight:600 }}>{o.deptName}</td>
                            <td>{o.parentDept}</td>
                            <td>{o.userCount}</td>
                            <td>
                              <span className={`${styles.tag} ${o.status === '활성' ? styles.tagGreen : styles.tagGray}`}>
                                <span className={styles.dot}/>{o.status}
                              </span>
                            </td>
                            <td><ChangeTypeTag type={o.changeType} /></td>
                            <td style={{ fontSize:11, color:'#b0b0b0' }}>{o.dataDate}</td>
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
              {selectedOrg && (
                <div className={styles.detailPanel}>
                  <div className={styles.detailHead}>
                    <div className={styles.detailTitle}>{selectedOrg.deptName}</div>
                    <button className={styles.detailClose} onClick={() => setSelectedOrg(null)}>
                      <i className="fa-solid fa-xmark" />
                    </button>
                  </div>
                  <div className={styles.detailBody}>
                    <div className={styles.detailSection}>
                      <div className={styles.detailSectionTitle}>부서 정보</div>
                      {[
                        { k:'부서 코드', v:selectedOrg.deptCode },
                        { k:'부서명', v:selectedOrg.deptName },
                        { k:'상위 부서', v:selectedOrg.parentDept },
                        { k:'사용자 수', v:`${selectedOrg.userCount}명` },
                      ].map(item => (
                        <div className={styles.detailRow} key={item.k}>
                          <span className={styles.detailKey}>{item.k}</span>
                          <span className={styles.detailVal}>{item.v}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.detailSection}>
                      <div className={styles.detailSectionTitle}>이력 정보</div>
                      {[
                        { k:'생성일', v:selectedOrg.createdAt },
                        { k:'수정일', v:selectedOrg.updatedAt },
                        { k:'변경 유형', v:selectedOrg.changeType },
                        { k:'상태', v:selectedOrg.status },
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
