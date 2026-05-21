import { useState } from 'react'
import styles from './Expiry.module.css'

const TODAY = new Date('2026-05-21')

const EXPIRY_ACCOUNTS = [
  { id:'ext_vendor01', name:'홍길동', dept:'IT벤더', type:'외부인력', expiryDate:'2026-05-24', status:'active' },
  { id:'proj_lee', name:'프로젝트이씨', dept:'개발팀', type:'임직원', expiryDate:'2026-05-26', status:'active' },
  { id:'temp_choi', name:'임시최씨', dept:'마케팅팀', type:'임직원', expiryDate:'2026-05-28', status:'active' },
  { id:'vendor_b', name:'벤더B계정', dept:'IT벤더', type:'외부인력', expiryDate:'2026-05-30', status:'active' },
  { id:'intern01', name:'인턴01', dept:'개발팀', type:'임직원', expiryDate:'2026-06-01', status:'active' },
  { id:'intern02', name:'인턴02', dept:'인프라팀', type:'임직원', expiryDate:'2026-06-05', status:'active' },
  { id:'ext_consult', name:'외부컨설턴트', dept:'경영지원팀', type:'외부인력', expiryDate:'2026-06-10', status:'active' },
  { id:'sys_temp', name:'임시시스템', dept:'—', type:'시스템', expiryDate:'2026-06-15', status:'active' },
  { id:'expired01', name:'만료계정01', dept:'영업팀', type:'임직원', expiryDate:'2026-05-10', status:'expired' },
  { id:'expired02', name:'만료계정02', dept:'IT벤더', type:'외부인력', expiryDate:'2026-05-05', status:'expired' },
  { id:'expired03', name:'만료계정03', dept:'개발팀', type:'임직원', expiryDate:'2026-04-30', status:'expired' },
]

const PAGE_SIZE = 10
const INIT_SEARCH = { userId:'', userName:'', dept:'', type:'전체', dateFrom:'', dateTo:'' }
const TABS = ['D-7','D-30','만료됨']
const EXTENSION_OPTIONS = ['30일','60일','90일','180일','직접 입력']

function getDays(expiryDate) {
  return Math.ceil((new Date(expiryDate) - TODAY) / (1000*60*60*24))
}

function DDay({ expiryDate }) {
  const days = getDays(expiryDate)
  if (days < 0) return <span className={styles.expired}>만료됨</span>
  if (days === 0) return <span className={styles.dday0}>D-Day</span>
  if (days <= 7) return <span className={styles.ddayWarn}>D-{days}</span>
  return <span className={styles.ddayNormal}>D-{days}</span>
}

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>만료</span>
}

function TypeTag({ type }) {
  if (type === '임직원') return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type === '외부인력') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

function addDays(dateStr, n) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export default function Expiry() {
  const [data, setData] = useState(EXPIRY_ACCOUNTS)
  const [tabIdx, setTabIdx] = useState(0)
  const [searchForm, setSearchForm] = useState(INIT_SEARCH)
  const [applied, setApplied] = useState(INIT_SEARCH)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [page, setPage] = useState(1)
  const [extModal, setExtModal] = useState(null) // { option:'30일', custom:'', reason:'' }
  const [expireModal, setExpireModal] = useState(null) // { reason:'' }

  function handleSearch() { setApplied({ ...searchForm }); setPage(1) }
  function handleReset() { setSearchForm(INIT_SEARCH); setApplied(INIT_SEARCH); setPage(1) }

  function getTabFilter(idx) {
    if (idx === 0) return a => getDays(a.expiryDate) >= 0 && getDays(a.expiryDate) <= 7
    if (idx === 1) return a => getDays(a.expiryDate) >= 0 && getDays(a.expiryDate) <= 30
    return a => getDays(a.expiryDate) < 0
  }

  const tabCounts = [
    EXPIRY_ACCOUNTS.filter(a => getDays(a.expiryDate) >= 0 && getDays(a.expiryDate) <= 7).length,
    EXPIRY_ACCOUNTS.filter(a => getDays(a.expiryDate) >= 0 && getDays(a.expiryDate) <= 30).length,
    EXPIRY_ACCOUNTS.filter(a => getDays(a.expiryDate) < 0).length,
  ]

  const filtered = data.filter(a => {
    if (!getTabFilter(tabIdx)(a)) return false
    if (applied.userId && !a.id.includes(applied.userId)) return false
    if (applied.userName && !a.name.includes(applied.userName)) return false
    if (applied.dept && !a.dept.includes(applied.dept)) return false
    if (applied.type !== '전체' && a.type !== applied.type) return false
    if (applied.dateFrom && a.expiryDate < applied.dateFrom) return false
    if (applied.dateTo && a.expiryDate > applied.dateTo) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const allPageChecked = rows.length > 0 && rows.every(r => selectedIds.has(r.id))

  function toggleAll() {
    const pageIds = rows.map(r => r.id)
    const allChecked = rows.every(r => selectedIds.has(r.id))
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (allChecked) pageIds.forEach(id => next.delete(id))
      else pageIds.forEach(id => next.add(id))
      return next
    })
  }

  function toggleRow(id) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function getExtDays(modal) {
    if (!modal) return 0
    if (modal.option === '직접 입력') return parseInt(modal.custom) || 0
    return parseInt(modal.option)
  }

  function getNewExpiry(modal) {
    if (!modal) return ''
    const n = getExtDays(modal)
    if (!n) return ''
    return addDays(TODAY.toISOString().slice(0,10), n)
  }

  function handleExtConfirm() {
    if (!extModal.reason.trim()) { alert('연장 사유를 입력해주세요.'); return }
    const n = getExtDays(extModal)
    if (!n) { alert('연장 기간을 입력해주세요.'); return }
    const ids = selectedIds
    setData(prev => prev.map(a => {
      if (!ids.has(a.id)) return a
      return { ...a, expiryDate: addDays(a.expiryDate, n), status: 'active' }
    }))
    alert(`${ids.size}개 계정의 만료일이 ${n}일 연장되었습니다.`)
    setSelectedIds(new Set())
    setExtModal(null)
  }

  function handleExpireConfirm() {
    if (!expireModal.reason.trim()) { alert('처리 사유를 입력해주세요.'); return }
    const ids = selectedIds
    setData(prev => prev.map(a => ids.has(a.id) ? { ...a, status: 'expired', expiryDate: TODAY.toISOString().slice(0,10) } : a))
    alert(`${ids.size}개 계정이 즉시 만료 처리되었습니다.`)
    setSelectedIds(new Set())
    setExpireModal(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 라이프사이클 <b>›</b> 계정 만료 관리</div>
            <div className={styles.cardTitle}>계정 만료 관리</div>
          </div>
        </div>

        {/* 요약 카드 */}
        <div className={styles.cardBody} style={{ flex: 'none', paddingBottom: 0 }}>
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconRed}`}>
                <i className="fa-solid fa-calendar-xmark" />
              </div>
              <div>
                <div className={styles.summaryLabel}>7일 내 만료</div>
                <div className={styles.summaryValue}>8건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconOrange}`}>
                <i className="fa-solid fa-calendar-days" />
              </div>
              <div>
                <div className={styles.summaryLabel}>30일 내 만료</div>
                <div className={styles.summaryValue}>34건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconGray}`}>
                <i className="fa-solid fa-ban" />
              </div>
              <div>
                <div className={styles.summaryLabel}>이미 만료</div>
                <div className={styles.summaryValue}>12건</div>
              </div>
            </div>
          </div>
        </div>

        {/* 탭 바 */}
        <div className={styles.tabBar}>
          {TABS.map((t, i) => (
            <button
              key={i}
              className={`${styles.tabBtn} ${tabIdx === i ? styles.active : ''}`}
              onClick={() => { setTabIdx(i); setPage(1); setSelectedIds(new Set()) }}
            >
              {t}
              <span className={`${styles.tabCount} ${i === 2 ? styles.tabCountGray : ''}`}>{tabCounts[i]}</span>
            </button>
          ))}
        </div>

        <div className={styles.cardBody} style={{ paddingTop: 16 }}>
          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>사용자 ID</span>
            <input className={styles.sInput} placeholder="ID 입력" value={searchForm.userId}
              onChange={e => setSearchForm(f => ({ ...f, userId: e.target.value }))} style={{ width: 110 }} />
            <span className={styles.sLabel}>사용자명</span>
            <input className={styles.sInput} placeholder="이름 입력" value={searchForm.userName}
              onChange={e => setSearchForm(f => ({ ...f, userName: e.target.value }))} style={{ width: 100 }} />
            <span className={styles.sLabel}>부서명</span>
            <input className={styles.sInput} placeholder="부서 입력" value={searchForm.dept}
              onChange={e => setSearchForm(f => ({ ...f, dept: e.target.value }))} style={{ width: 100 }} />
            <span className={styles.sLabel}>사용자 타입</span>
            <select className={styles.sInput} value={searchForm.type}
              onChange={e => setSearchForm(f => ({ ...f, type: e.target.value }))} style={{ width: 90 }}>
              {['전체','임직원','외부인력','시스템'].map(o => <option key={o}>{o}</option>)}
            </select>
            <span className={styles.sLabel}>만료일</span>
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

          {/* 결과 + 액션 */}
          <div className={styles.resultRow}>
            <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>
            <div className={styles.actionGroup}>
              <button className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => { if (selectedIds.size === 0) { alert('계정을 선택해주세요.'); return } setExtModal({ option:'30일', custom:'', reason:'' }) }}
                disabled={selectedIds.size === 0}>
                <i className="fa-solid fa-calendar-plus" /> 만료 연장
              </button>
              <button className={`${styles.btn} ${styles.btnDanger}`}
                onClick={() => { if (selectedIds.size === 0) { alert('계정을 선택해주세요.'); return } setExpireModal({ reason:'' }) }}
                disabled={selectedIds.size === 0}>
                <i className="fa-solid fa-ban" /> 즉시 만료 처리
              </button>
            </div>
          </div>

          {/* 테이블 */}
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th style={{ width: 36 }}><input type="checkbox" checked={allPageChecked} onChange={toggleAll} /></th>
                  <th>사용자 ID</th>
                  <th>사용자명</th>
                  <th>부서명</th>
                  <th>사용자 타입</th>
                  <th>만료일</th>
                  <th>D-Day</th>
                  <th>계정 상태</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={9} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map(a => (
                  <tr key={a.id}>
                    <td><input type="checkbox" checked={selectedIds.has(a.id)} onChange={() => toggleRow(a.id)} /></td>
                    <td className={styles.userId}>{a.id}</td>
                    <td>{a.name}</td>
                    <td>{a.dept}</td>
                    <td><TypeTag type={a.type} /></td>
                    <td style={{ fontSize: 12 }}>{a.expiryDate}</td>
                    <td><DDay expiryDate={a.expiryDate} /></td>
                    <td><StatusTag status={a.status} /></td>
                    <td>
                      {a.status !== 'expired' ? (
                        <button className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`}
                          onClick={() => { setSelectedIds(new Set([a.id])); setExtModal({ option:'30일', custom:'', reason:'' }) }}>
                          연장
                        </button>
                      ) : (
                        <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`}
                          onClick={() => alert('만료된 계정입니다.')}>
                          상세
                        </button>
                      )}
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
      </div>

      {/* 만료 연장 모달 */}
      {extModal && (
        <div className={styles.modalOverlay} onClick={() => setExtModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              <i className="fa-solid fa-calendar-plus" style={{ color:'#f7941d' }} /> 만료 연장
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>선택 계정</label>
              <input className={styles.formInputReadonly} readOnly value={`${selectedIds.size}개`} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>연장 기간 <span className={styles.req}>*</span></label>
              <select className={styles.formSelect} value={extModal.option}
                onChange={e => setExtModal(m => ({ ...m, option: e.target.value }))}>
                {EXTENSION_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            {extModal.option === '직접 입력' && (
              <div className={styles.formRow}>
                <label className={styles.formLabel}>연장 일수 <span className={styles.req}>*</span></label>
                <input className={styles.formInput} type="number" placeholder="일수 입력"
                  value={extModal.custom} onChange={e => setExtModal(m => ({ ...m, custom: e.target.value }))} />
              </div>
            )}
            <div className={styles.formRow}>
              <label className={styles.formLabel}>연장 후 만료일</label>
              <input className={styles.formInputReadonly} readOnly
                value={getNewExpiry(extModal) ? getNewExpiry(extModal) : '—'} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>연장 사유 <span className={styles.req}>*</span></label>
              <textarea className={styles.formTextarea} placeholder="연장 사유를 입력해주세요."
                value={extModal.reason} onChange={e => setExtModal(m => ({ ...m, reason: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setExtModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleExtConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 즉시 만료 처리 모달 */}
      {expireModal && (
        <div className={styles.modalOverlay} onClick={() => setExpireModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              <i className="fa-solid fa-ban" style={{ color:'#dc2626' }} /> 즉시 만료 처리
            </div>
            <div className={styles.modalBody}>
              선택한 <strong>{selectedIds.size}</strong>개 계정을 즉시 만료 처리하시겠습니까?<br />
              <span style={{ fontSize: 12, color:'#b0b0b0' }}>만료 처리된 계정은 즉시 로그인이 불가합니다.</span>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>처리 사유 <span className={styles.req}>*</span></label>
              <textarea className={styles.formTextarea} placeholder="처리 사유를 입력해주세요."
                value={expireModal.reason} onChange={e => setExpireModal(m => ({ ...m, reason: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setExpireModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnRed}`} onClick={handleExpireConfirm}>만료 처리</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
