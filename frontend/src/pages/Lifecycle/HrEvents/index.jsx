import { useState } from 'react'
import styles from './HrEvents.module.css'

const HR_EVENTS = [
  {
    id:'EVT-20260521-001', type:'입사', status:'성공', userId:'new_emp01', userName:'신입사원김', deptFrom:null, deptTo:'개발팀', titleFrom:null, titleTo:'사원',
    occurredAt:'2026-05-21 09:00', processedAt:'2026-05-21 09:02',
    processes:[
      { desc:'계정 자동 생성 (ID: new_emp01)', ok:true },
      { desc:'기본 역할 할당 (ERP 일반 사용자)', ok:true },
      { desc:'입사 알림 이메일 발송', ok:true },
    ]
  },
  {
    id:'EVT-20260521-002', type:'퇴사', status:'성공', userId:'csim', userName:'심창수', deptFrom:'영업팀', deptTo:null, titleFrom:'과장', titleTo:null,
    occurredAt:'2026-05-21 09:00', processedAt:'2026-05-21 09:03',
    processes:[
      { desc:'계정 비활성화 처리', ok:true },
      { desc:'전체 역할 회수', ok:true },
      { desc:'퇴직 알림 발송', ok:true },
    ]
  },
  {
    id:'EVT-20260521-003', type:'부서이동', status:'실패', userId:'ykim', userName:'김영수', deptFrom:'개발팀', deptTo:'인프라팀', titleFrom:'책임', titleTo:'책임',
    occurredAt:'2026-05-21 09:00', processedAt:'2026-05-21 09:04',
    errorCode:'SMTP_CONN_TIMEOUT', errorMsg:'Connection timed out to mail.example.com:587',
    processes:[
      { desc:'계정 부서 코드 업데이트 (DEV → INFRA)', ok:true },
      { desc:'프로비저닝 스케줄러 트리거', ok:true },
      { desc:'부서이동 알림 이메일 발송', ok:false },
    ]
  },
  {
    id:'EVT-20260521-004', type:'직책변경', status:'성공', userId:'hjjeon', userName:'전효준', deptFrom:'개발팀', deptTo:'개발팀', titleFrom:'주임', titleTo:'선임',
    occurredAt:'2026-05-21 09:00', processedAt:'2026-05-21 09:05',
    processes:[
      { desc:'계정 직책 업데이트 (주임 → 선임)', ok:true },
      { desc:'직책변경 알림 발송', ok:true },
    ]
  },
  {
    id:'EVT-20260521-005', type:'복직', status:'성공', userId:'leave_back01', userName:'복직자박', deptFrom:null, deptTo:'마케팅팀', titleFrom:null, titleTo:'대리',
    occurredAt:'2026-05-21 09:00', processedAt:'2026-05-21 09:06',
    processes:[
      { desc:'계정 활성화', ok:true },
      { desc:'이전 역할 복구 (HR 조회자, ERP 일반 사용자)', ok:true },
      { desc:'복직 알림 발송', ok:true },
    ]
  },
  {
    id:'EVT-20260520-001', type:'휴직', status:'성공', userId:'oykwon', userName:'권오영', deptFrom:'영업팀', deptTo:'영업팀', titleFrom:'대리', titleTo:'대리',
    occurredAt:'2026-05-20 18:00', processedAt:'2026-05-20 18:02',
    processes:[
      { desc:'계정 임시 비활성화', ok:true },
      { desc:'역할 보류 처리 (복직 시 자동 복구)', ok:true },
    ]
  },
  {
    id:'EVT-20260520-002', type:'입사', status:'성공', userId:'new_emp02', userName:'신입이씨', deptFrom:null, deptTo:'재무팀', titleFrom:null, titleTo:'사원',
    occurredAt:'2026-05-20 09:00', processedAt:'2026-05-20 09:03',
    processes:[
      { desc:'계정 자동 생성 (ID: new_emp02)', ok:true },
      { desc:'기본 역할 할당', ok:true },
      { desc:'입사 알림 발송', ok:true },
    ]
  },
  {
    id:'EVT-20260519-001', type:'부서이동', status:'성공', userId:'btkim', userName:'김병태', deptFrom:'인프라팀', deptTo:'개발팀', titleFrom:'수석', titleTo:'수석',
    occurredAt:'2026-05-19 09:00', processedAt:'2026-05-19 09:04',
    processes:[
      { desc:'계정 부서 업데이트', ok:true },
      { desc:'프로비저닝 트리거', ok:true },
      { desc:'알림 발송', ok:true },
    ]
  },
]

const PAGE_SIZE = 10
const INIT_SEARCH = { type:'전체', status:'전체', userName:'', dateFrom:'', dateTo:'' }

function EventTypeTag({ type }) {
  const map = {
    '입사':   styles.tagGreen,
    '퇴사':   styles.tagRed,
    '부서이동': styles.tagBlue,
    '직책변경': styles.tagPurple,
    '휴직':   styles.tagOrange,
    '복직':   styles.tagYellow,
  }
  return <span className={`${styles.tag} ${map[type] || styles.tagGray}`}>{type}</span>
}

function StatusTag({ status }) {
  if (status === '성공') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>성공</span>
  if (status === '실패') return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>실패</span>
  return <span className={`${styles.tag} ${styles.tagOrange}`}><span className={styles.dot}/>처리중</span>
}

export default function HrEvents() {
  const [data, setData] = useState(HR_EVENTS)
  const [searchForm, setSearchForm] = useState(INIT_SEARCH)
  const [applied, setApplied] = useState(INIT_SEARCH)
  const [page, setPage] = useState(1)
  const [selectedEvent, setSelectedEvent] = useState(null)

  function handleSearch() { setApplied({ ...searchForm }); setPage(1) }
  function handleReset() { setSearchForm(INIT_SEARCH); setApplied(INIT_SEARCH); setPage(1) }

  const filtered = data.filter(e => {
    if (applied.type !== '전체' && e.type !== applied.type) return false
    if (applied.status !== '전체' && e.status !== applied.status) return false
    if (applied.userName && !e.userName.includes(applied.userName)) return false
    if (applied.dateFrom && e.occurredAt.slice(0,10) < applied.dateFrom) return false
    if (applied.dateTo && e.occurredAt.slice(0,10) > applied.dateTo) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function handleRetry(event) {
    setData(prev => prev.map(e => e.id === event.id
      ? { ...e, status:'성공', processedAt:'2026-05-21 재처리', errorCode:undefined, errorMsg:undefined,
          processes: e.processes.map(p => ({ ...p, ok:true })) }
      : e
    ))
    if (selectedEvent?.id === event.id) {
      setSelectedEvent(prev => ({
        ...prev, status:'성공', processedAt:'2026-05-21 재처리', errorCode:undefined, errorMsg:undefined,
        processes: prev.processes.map(p => ({ ...p, ok:true }))
      }))
    }
    alert(`이벤트 ${event.id} 재처리가 완료되었습니다.`)
  }

  function getSummaryDesc(event) {
    if (event.type === '입사') return `계정 생성 → ${event.deptTo} / ${event.titleTo}`
    if (event.type === '퇴사') return `계정 비활성화, 역할 전체 회수`
    if (event.type === '부서이동') return `${event.deptFrom} → ${event.deptTo}`
    if (event.type === '직책변경') return `${event.titleFrom} → ${event.titleTo}`
    if (event.type === '휴직') return `계정 임시 비활성화`
    if (event.type === '복직') return `계정 활성화, 역할 복구`
    return '—'
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 라이프사이클 <b>›</b> 인사 이벤트 처리 이력</div>
            <div className={styles.cardTitle}>인사 이벤트 처리 이력</div>
          </div>
        </div>

        <div className={styles.cardBody}>
          {/* 요약 카드 */}
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconBlue}`}>
                <i className="fa-solid fa-bolt" />
              </div>
              <div>
                <div className={styles.summaryLabel}>금일 이벤트</div>
                <div className={styles.summaryValue}>5건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconGreen}`}>
                <i className="fa-solid fa-circle-check" />
              </div>
              <div>
                <div className={styles.summaryLabel}>처리 성공</div>
                <div className={styles.summaryValue}>4건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconRed}`}>
                <i className="fa-solid fa-circle-xmark" />
              </div>
              <div>
                <div className={styles.summaryLabel}>처리 실패</div>
                <div className={styles.summaryValue}>1건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconGray}`}>
                <i className="fa-solid fa-chart-bar" />
              </div>
              <div>
                <div className={styles.summaryLabel}>이번달 누계</div>
                <div className={styles.summaryValue}>127건</div>
              </div>
            </div>
          </div>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>이벤트 유형</span>
            <select className={styles.sInput} value={searchForm.type}
              onChange={e => setSearchForm(f => ({ ...f, type: e.target.value }))} style={{ width: 100 }}>
              {['전체','입사','퇴사','부서이동','직책변경','휴직','복직'].map(o => <option key={o}>{o}</option>)}
            </select>
            <span className={styles.sLabel}>처리 상태</span>
            <select className={styles.sInput} value={searchForm.status}
              onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))} style={{ width: 80 }}>
              {['전체','성공','실패','처리중'].map(o => <option key={o}>{o}</option>)}
            </select>
            <span className={styles.sLabel}>사용자명</span>
            <input className={styles.sInput} placeholder="이름 입력" value={searchForm.userName}
              onChange={e => setSearchForm(f => ({ ...f, userName: e.target.value }))} style={{ width: 100 }} />
            <span className={styles.sLabel}>기간</span>
            <input className={styles.sInput} type="date" value={searchForm.dateFrom}
              onChange={e => setSearchForm(f => ({ ...f, dateFrom: e.target.value }))} style={{ width: 130 }} />
            <span className={styles.dateSep}>~</span>
            <input className={styles.sInput} type="date" value={searchForm.dateTo}
              onChange={e => setSearchForm(f => ({ ...f, dateTo: e.target.value }))} style={{ width: 130 }} />
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
              <i className="fa-solid fa-magnifying-glass" /> 검색
            </button>
            <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>초기화</button>
          </div>

          {/* 결과 건수 */}
          <div className={styles.resultRow}>
            <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>
          </div>

          {/* 메인 영역 */}
          <div className={styles.mainArea}>
            <div className={styles.tableArea}>
              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th>이벤트 ID</th>
                      <th>이벤트 유형</th>
                      <th>대상 사용자</th>
                      <th>처리 내용</th>
                      <th>처리 상태</th>
                      <th>이벤트 발생일</th>
                      <th>처리일시</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={8} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                    ) : rows.map(e => (
                      <tr
                        key={e.id}
                        className={[
                          styles.rowClickable,
                          e.status === '실패' ? styles.failRow : '',
                          selectedEvent?.id === e.id ? styles.selected : '',
                        ].filter(Boolean).join(' ')}
                        onClick={() => setSelectedEvent(prev => prev?.id === e.id ? null : e)}
                      >
                        <td className={styles.eventId}>{e.id}</td>
                        <td><EventTypeTag type={e.type} /></td>
                        <td>
                          <div style={{ fontWeight:600, fontSize:12 }}>{e.userName}</div>
                          <div style={{ fontSize:11, color:'#b0b0b0' }}>{e.userId}</div>
                        </td>
                        <td style={{ fontSize:11, color:'#606080', maxWidth:200 }}>{getSummaryDesc(e)}</td>
                        <td><StatusTag status={e.status} /></td>
                        <td style={{ fontSize:11, color:'#b0b0b0' }}>{e.occurredAt}</td>
                        <td style={{ fontSize:11, color:'#b0b0b0' }}>{e.processedAt}</td>
                        <td onClick={ev => ev.stopPropagation()}>
                          {e.status === '실패'
                            ? <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={() => handleRetry(e)}>
                                <i className="fa-solid fa-rotate-right" /> 재처리
                              </button>
                            : <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => setSelectedEvent(e)}>
                                상세보기
                              </button>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 페이지네이션 */}
              {totalPages > 1 && (
                <div className={styles.paging}>
                  <div className={styles.pagingInfo}>{(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE,filtered.length)} / {filtered.length}건</div>
                  <div className={styles.pagingGroup}>
                    <button className={styles.pg} onClick={() => setPage(1)} disabled={page===1}>«</button>
                    <button className={styles.pg} onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}>‹</button>
                    {Array.from({ length: totalPages }, (_,i) => i+1).map(p => (
                      <button key={p} className={`${styles.pg} ${p===page ? styles.pgOn : ''}`} onClick={() => setPage(p)}>{p}</button>
                    ))}
                    <button className={styles.pg} onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}>›</button>
                    <button className={styles.pg} onClick={() => setPage(totalPages)} disabled={page===totalPages}>»</button>
                  </div>
                  <div style={{ width: 80 }} />
                </div>
              )}
            </div>

            {/* 상세 Drawer */}
            {selectedEvent && (
              <div className={styles.drawer}>
                <div className={styles.drawerHead}>
                  <div className={styles.drawerTitle}>
                    <div style={{ fontSize:11, color:'#b0b0b0', marginBottom:4, fontFamily:'monospace' }}>{selectedEvent.id}</div>
                    <EventTypeTag type={selectedEvent.type} />
                  </div>
                  <button className={styles.drawerClose} onClick={() => setSelectedEvent(null)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
                <div className={styles.drawerBody}>
                  {/* 이벤트 정보 */}
                  <div className={styles.drawerSection}>
                    <div className={styles.drawerSectionTitle}>이벤트 정보</div>
                    <div className={styles.drawerRow}>
                      <span className={styles.drawerKey}>유형</span>
                      <span className={styles.drawerVal}><EventTypeTag type={selectedEvent.type} /></span>
                    </div>
                    <div className={styles.drawerRow}>
                      <span className={styles.drawerKey}>처리 상태</span>
                      <span className={styles.drawerVal}><StatusTag status={selectedEvent.status} /></span>
                    </div>
                    <div className={styles.drawerRow}>
                      <span className={styles.drawerKey}>발생일</span>
                      <span className={styles.drawerVal}>{selectedEvent.occurredAt}</span>
                    </div>
                    <div className={styles.drawerRow}>
                      <span className={styles.drawerKey}>처리일시</span>
                      <span className={styles.drawerVal}>{selectedEvent.processedAt}</span>
                    </div>
                  </div>

                  {/* 대상 사용자 */}
                  <div className={styles.drawerSection}>
                    <div className={styles.drawerSectionTitle}>대상 사용자</div>
                    <div className={styles.drawerRow}>
                      <span className={styles.drawerKey}>ID</span>
                      <span className={styles.drawerVal} style={{ fontFamily:'monospace', fontSize:11 }}>{selectedEvent.userId}</span>
                    </div>
                    <div className={styles.drawerRow}>
                      <span className={styles.drawerKey}>이름</span>
                      <span className={styles.drawerVal}>{selectedEvent.userName}</span>
                    </div>
                    {(selectedEvent.deptFrom || selectedEvent.deptTo) && (
                      <div className={styles.drawerRow}>
                        <span className={styles.drawerKey}>부서</span>
                        <span className={styles.drawerValArrow}>
                          {selectedEvent.deptFrom && <span>{selectedEvent.deptFrom}</span>}
                          {selectedEvent.deptFrom && selectedEvent.deptTo && <span className={styles.arrow}><i className="fa-solid fa-arrow-right" /></span>}
                          {selectedEvent.deptTo && <span>{selectedEvent.deptTo}</span>}
                        </span>
                      </div>
                    )}
                    {(selectedEvent.titleFrom || selectedEvent.titleTo) && (
                      <div className={styles.drawerRow}>
                        <span className={styles.drawerKey}>직책</span>
                        <span className={styles.drawerValArrow}>
                          {selectedEvent.titleFrom && <span>{selectedEvent.titleFrom}</span>}
                          {selectedEvent.titleFrom && selectedEvent.titleTo && <span className={styles.arrow}><i className="fa-solid fa-arrow-right" /></span>}
                          {selectedEvent.titleTo && <span>{selectedEvent.titleTo}</span>}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 처리 내용 */}
                  <div className={styles.drawerSection}>
                    <div className={styles.drawerSectionTitle}>처리 내용</div>
                    {selectedEvent.processes.map((p, i) => (
                      <div className={styles.processItem} key={i}>
                        {p.ok
                          ? <i className={`fa-solid fa-circle-check success`} />
                          : <i className={`fa-solid fa-circle-xmark fail`} />}
                        <span className={`${styles.processDesc} ${p.ok ? '' : styles.fail}`}>{p.desc}</span>
                      </div>
                    ))}
                  </div>

                  {/* 오류 정보 */}
                  {selectedEvent.status === '실패' && selectedEvent.errorCode && (
                    <div className={styles.drawerSection}>
                      <div className={styles.drawerSectionTitle}>오류 정보</div>
                      <div className={styles.errorBox}>
                        <div className={styles.errorCode}>오류 코드: {selectedEvent.errorCode}</div>
                        <div className={styles.errorMsg}>오류 메시지: {selectedEvent.errorMsg}</div>
                      </div>
                    </div>
                  )}
                </div>

                {selectedEvent.status === '실패' && (
                  <div className={styles.drawerFooter}>
                    <button className={`${styles.btn} ${styles.btnDanger}`} style={{ width:'100%', justifyContent:'center' }}
                      onClick={() => handleRetry(selectedEvent)}>
                      <i className="fa-solid fa-rotate-right" /> 재처리
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
