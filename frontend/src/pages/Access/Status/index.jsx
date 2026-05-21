import { useState } from 'react'
import styles from './Status.module.css'

const ALL_REQUESTS = [
  { id:'REQ-2026-0521', requester:'박나은', reqType:'역할 추가', target:'ERP 관리자', status:'대기', urgent:false, requestedAt:'2026-05-21 09:20', processedAt:'-',
    timeline:[{label:'요청 제출', actor:'박나은', at:'2026-05-21 09:20', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'김병태', at:'-', status:'pending'}] },
  { id:'REQ-2026-0520', requester:'최유진', reqType:'역할 추가', target:'재무 관리자', status:'대기', urgent:true, requestedAt:'2026-05-20 16:45', processedAt:'-',
    timeline:[{label:'요청 제출', actor:'최유진', at:'2026-05-20 16:45', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'권수완', at:'-', status:'pending'}] },
  { id:'REQ-2026-0519', requester:'홍길동', reqType:'역할 추가', target:'HR 조회자', status:'대기', urgent:false, requestedAt:'2026-05-20 14:30', processedAt:'-',
    timeline:[{label:'요청 제출', actor:'홍길동', at:'2026-05-20 14:30', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'신재호', at:'-', status:'pending'}] },
  { id:'REQ-2026-0518', requester:'이재민', reqType:'역할 해제', target:'DB 관리자', status:'대기', urgent:false, requestedAt:'2026-05-19 11:00', processedAt:'-',
    timeline:[{label:'요청 제출', actor:'이재민', at:'2026-05-19 11:00', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'김병태', at:'-', status:'pending'}] },
  { id:'REQ-2026-0515', requester:'변병윤', reqType:'역할 추가', target:'ERP 일반 사용자', status:'승인', urgent:false, requestedAt:'2026-05-17 09:00', processedAt:'2026-05-18 10:30',
    timeline:[{label:'요청 제출', actor:'변병윤', at:'2026-05-17 09:00', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'변병윤 (소유자)', at:'2026-05-18 10:30', status:'done'}] },
  { id:'REQ-2026-0514', requester:'권오영', reqType:'역할 추가', target:'MES 조회자', status:'승인', urgent:false, requestedAt:'2026-05-16 13:00', processedAt:'2026-05-17 09:00',
    timeline:[{label:'요청 제출', actor:'권오영', at:'2026-05-16 13:00', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'이은숙 (소유자)', at:'2026-05-17 09:00', status:'done'}] },
  { id:'REQ-2026-0512', requester:'심창수', reqType:'역할 추가', target:'DB 관리자', status:'반려', urgent:false, requestedAt:'2026-05-15 10:00', processedAt:'2026-05-17 14:20',
    timeline:[{label:'요청 제출', actor:'심창수', at:'2026-05-15 10:00', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'김병태 (소유자)', at:'2026-05-17 14:20', status:'rejected', comment:'SoD 충돌로 인한 반려'}] },
  { id:'REQ-2026-0511', requester:'장민기', reqType:'역할 해제', target:'ERP 관리자', status:'승인', urgent:false, requestedAt:'2026-05-14 09:30', processedAt:'2026-05-14 11:00',
    timeline:[{label:'요청 제출', actor:'장민기', at:'2026-05-14 09:30', status:'done'},{label:'1단계: 역할 소유자 승인', actor:'김병태 (소유자)', at:'2026-05-14 11:00', status:'done'}] },
  { id:'REQ-2026-0510', requester:'권오영', reqType:'계정 생성', target:'신규 사용자', status:'승인', urgent:false, requestedAt:'2026-05-13 14:00', processedAt:'2026-05-16 09:15',
    timeline:[{label:'요청 제출', actor:'권오영', at:'2026-05-13 14:00', status:'done'},{label:'1단계 승인', actor:'관리자', at:'2026-05-16 09:15', status:'done'}] },
  { id:'REQ-2026-0508', requester:'신재호', reqType:'역할 추가', target:'재무 관리자', status:'철회', urgent:false, requestedAt:'2026-05-12 10:00', processedAt:'2026-05-13 09:00',
    timeline:[{label:'요청 제출', actor:'신재호', at:'2026-05-12 10:00', status:'done'},{label:'요청자 철회', actor:'신재호', at:'2026-05-13 09:00', status:'rejected'}] },
]

const PAGE_SIZE = 10
const INIT_FILTER = { requester:'', reqType:'전체', status:'전체', dateFrom:'', dateTo:'' }

function StatusTag({ status }) {
  const cls = { '대기': styles.tagOrange, '승인': styles.tagGreen, '반려': styles.tagRed, '철회': styles.tagGray }
  return <span className={`${styles.tag} ${cls[status] || styles.tagGray}`}><span className={styles.dot} />{status}</span>
}

export default function AccessStatus() {
  const [searchForm, setSearchForm] = useState(INIT_FILTER)
  const [applied, setApplied] = useState(INIT_FILTER)
  const [selectedReq, setSelectedReq] = useState(null)
  const [page, setPage] = useState(1)

  function handleSearch() { setApplied({ ...searchForm }); setPage(1); setSelectedReq(null) }
  function handleReset() { setSearchForm(INIT_FILTER); setApplied(INIT_FILTER); setPage(1); setSelectedReq(null) }

  const filtered = ALL_REQUESTS.filter(r => {
    if (applied.requester && !r.requester.includes(applied.requester)) return false
    if (applied.reqType !== '전체' && r.reqType !== applied.reqType) return false
    if (applied.status !== '전체' && r.status !== applied.status) return false
    if (applied.dateFrom && r.requestedAt < applied.dateFrom) return false
    if (applied.dateTo && r.requestedAt.slice(0, 10) > applied.dateTo) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 요청 현황 조회</div>
            <div className={styles.cardTitle}>요청 현황 조회</div>
          </div>
        </div>

        <div className={styles.mainArea}>
          <div className={styles.tableArea}>
            {/* 검색 */}
            <div className={styles.searchWrap}>
              <span className={styles.sLabel}>요청자</span>
              <input className={styles.sInput} placeholder="요청자 이름" style={{ width:110 }}
                value={searchForm.requester} onChange={e => setSearchForm(f => ({ ...f, requester: e.target.value }))} />

              <span className={styles.sLabel}>요청 유형</span>
              <select className={styles.sInput} style={{ width:110 }}
                value={searchForm.reqType} onChange={e => setSearchForm(f => ({ ...f, reqType: e.target.value }))}>
                {['전체','역할 추가','역할 해제','계정 생성'].map(s => <option key={s}>{s}</option>)}
              </select>

              <span className={styles.sLabel}>상태</span>
              <select className={styles.sInput} style={{ width:80 }}
                value={searchForm.status} onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))}>
                {['전체','대기','승인','반려','철회'].map(s => <option key={s}>{s}</option>)}
              </select>

              <span className={styles.sLabel}>기간</span>
              <input className={styles.sInput} type="date" style={{ width:130 }}
                value={searchForm.dateFrom} onChange={e => setSearchForm(f => ({ ...f, dateFrom: e.target.value }))} />
              <span className={styles.dateSep}>~</span>
              <input className={styles.sInput} type="date" style={{ width:130 }}
                value={searchForm.dateTo} onChange={e => setSearchForm(f => ({ ...f, dateTo: e.target.value }))} />

              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
                <i className="fa-solid fa-magnifying-glass" /> 검색
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>초기화</button>
            </div>

            <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>

            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr>
                    <th>요청번호</th>
                    <th>요청자</th>
                    <th>요청 유형</th>
                    <th>대상</th>
                    <th>상태</th>
                    <th>긴급</th>
                    <th>요청일</th>
                    <th>처리일</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr><td colSpan={8} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                  ) : rows.map(req => (
                    <tr key={req.id}
                      className={selectedReq?.id === req.id ? styles.selectedRow : ''}
                      onClick={() => setSelectedReq(prev => prev?.id === req.id ? null : req)}>
                      <td style={{ fontFamily:'monospace', fontSize:11, color:'#606080' }}>{req.id}</td>
                      <td>{req.requester}</td>
                      <td>{req.reqType}</td>
                      <td>{req.target}</td>
                      <td><StatusTag status={req.status} /></td>
                      <td>
                        {req.urgent
                          ? <span className={styles.urgentBadge}><i className="fa-solid fa-bolt" />긴급</span>
                          : <span style={{ color:'#ccc', fontSize:11 }}>—</span>}
                      </td>
                      <td style={{ fontSize:11, color:'#b0b0b0' }}>{req.requestedAt}</td>
                      <td style={{ fontSize:11, color:'#b0b0b0' }}>{req.processedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className={styles.paging}>
                <div className={styles.pagingInfo}>{(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, filtered.length)} / {filtered.length}건</div>
                <div className={styles.pagingGroup}>
                  <button className={styles.pg} onClick={() => setPage(1)} disabled={page===1}>«</button>
                  <button className={styles.pg} onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}>‹</button>
                  {Array.from({ length: totalPages }, (_,i) => i+1).map(p => (
                    <button key={p} className={`${styles.pg} ${p===page ? styles.pgOn : ''}`} onClick={() => setPage(p)}>{p}</button>
                  ))}
                  <button className={styles.pg} onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}>›</button>
                  <button className={styles.pg} onClick={() => setPage(totalPages)} disabled={page===totalPages}>»</button>
                </div>
                <div className={styles.pagingSize}>페이지당 {PAGE_SIZE}건</div>
              </div>
            )}
          </div>

          {/* 드로어 */}
          {selectedReq && (
            <div className={styles.drawer}>
              <div className={styles.drawerHead}>
                <div>
                  <div style={{ fontSize:11, color:'#b0b0b0', marginBottom:2, fontFamily:'monospace' }}>{selectedReq.id}</div>
                  <div className={styles.drawerTitle}>{selectedReq.reqType}</div>
                </div>
                <button className={styles.drawerClose} onClick={() => setSelectedReq(null)}>
                  <i className="fa-solid fa-xmark" />
                </button>
              </div>

              <div className={styles.drawerSection}>
                <div className={styles.drawerSectionTitle}>요청 정보</div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>요청자</span><span className={styles.drawerVal}>{selectedReq.requester}</span></div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>대상</span><span className={styles.drawerVal}>{selectedReq.target}</span></div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>상태</span><span className={styles.drawerVal}><StatusTag status={selectedReq.status} /></span></div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>요청일</span><span className={styles.drawerVal}>{selectedReq.requestedAt}</span></div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>처리일</span><span className={styles.drawerVal}>{selectedReq.processedAt}</span></div>
                {selectedReq.urgent && (
                  <div className={styles.drawerRow}><span className={styles.drawerKey}>긴급</span><span className={styles.drawerVal}><span className={styles.urgentBadge}><i className="fa-solid fa-bolt" />긴급</span></span></div>
                )}
              </div>

              <div className={styles.drawerSection}>
                <div className={styles.drawerSectionTitle}>처리 단계</div>
                <div className={styles.timeline}>
                  {selectedReq.timeline.map((item, idx) => (
                    <div key={idx} className={styles.timelineItem}>
                      <div className={`${styles.timelineDot} ${styles[item.status]}`}>
                        {item.status === 'done' && <i className="fa-solid fa-check" />}
                        {item.status === 'rejected' && <i className="fa-solid fa-xmark" />}
                        {item.status === 'pending' && <i className="fa-solid fa-ellipsis" />}
                      </div>
                      <div className={styles.timelineContent}>
                        <div className={styles.timelineLabel}>{item.label}</div>
                        <div className={styles.timelineMeta}>{item.actor} · {item.at}</div>
                        {item.comment && <div className={styles.timelineComment}>{item.comment}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
