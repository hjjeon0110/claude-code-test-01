import { useState } from 'react'
import styles from './Dormant.module.css'

const DORMANT_ACCOUNTS = [
  { id:'mkjang', name:'장민기', dept:'인프라팀', type:'임직원', dormantDays:95, lastLogin:'2026-02-15', roleCount:2, status:'active' },
  { id:'csim', name:'심창수', dept:'영업팀', type:'임직원', dormantDays:141, lastLogin:'2025-12-31', roleCount:1, status:'active' },
  { id:'old_vendor01', name:'구협력사계정', dept:'IT벤더', type:'외부인력', dormantDays:210, lastLogin:'2025-10-22', roleCount:3, status:'active' },
  { id:'sys_legacy', name:'레거시시스템', dept:'—', type:'시스템', dormantDays:390, lastLogin:'2025-05-01', roleCount:1, status:'active' },
  { id:'ext_park', name:'박외부', dept:'IT벤더', type:'외부인력', dormantDays:185, lastLogin:'2025-11-15', roleCount:2, status:'active' },
  { id:'jmbyun_old', name:'변병윤(구)', dept:'개발팀', type:'임직원', dormantDays:92, lastLogin:'2026-02-18', roleCount:0, status:'active' },
  { id:'temp_sys', name:'임시시스템계정', dept:'—', type:'시스템', dormantDays:420, lastLogin:'2025-04-10', roleCount:2, status:'active' },
  { id:'trainee01', name:'인턴계정01', dept:'경영지원팀', type:'임직원', dormantDays:110, lastLogin:'2026-02-01', roleCount:1, status:'active' },
]

const PAGE_SIZE = 10
const INIT_SEARCH = { userId:'', userName:'', dept:'', type:'전체' }
const TABS = [
  { label:'90일 이상', min:90, max:Infinity },
  { label:'180일 이상', min:180, max:Infinity },
  { label:'365일 이상', min:365, max:Infinity },
]

const POLICY_ACTIONS = ['알림 발송만','비활성화','삭제','처리 없음']

function DormantPeriod({ days }) {
  const cls = days >= 365 ? styles.periodCritical : days >= 180 ? styles.periodHigh : styles.periodMedium
  return <span className={cls}>{days}일</span>
}

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
}

function TypeTag({ type }) {
  if (type === '임직원') return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type === '외부인력') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

export default function Dormant() {
  const [data, setData] = useState(DORMANT_ACCOUNTS)
  const [tabIdx, setTabIdx] = useState(0)
  const [searchForm, setSearchForm] = useState(INIT_SEARCH)
  const [applied, setApplied] = useState(INIT_SEARCH)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [page, setPage] = useState(1)
  const [settingOpen, setSettingOpen] = useState(true)
  const [policies, setPolicies] = useState([
    { days:90, action:'알림 발송만', active:false },
    { days:180, action:'비활성화', active:true },
    { days:365, action:'삭제', active:false },
  ])
  const [modal, setModal] = useState(null) // { type: 'deactivate'|'notify'|'keep', reason:'', channel:'이메일' }

  function handleSearch() { setApplied({ ...searchForm }); setPage(1) }
  function handleReset() { setSearchForm(INIT_SEARCH); setApplied(INIT_SEARCH); setPage(1) }

  const tabFilter = TABS[tabIdx]
  const filtered = data.filter(a => {
    if (a.dormantDays < tabFilter.min) return false
    if (applied.userId && !a.id.includes(applied.userId)) return false
    if (applied.userName && !a.name.includes(applied.userName)) return false
    if (applied.dept && !a.dept.includes(applied.dept)) return false
    if (applied.type !== '전체' && a.type !== applied.type) return false
    return true
  })

  const tabCounts = TABS.map(t => DORMANT_ACCOUNTS.filter(a => a.dormantDays >= t.min).length)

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

  function openModal(type) {
    if (selectedIds.size === 0) { alert('처리할 계정을 선택해주세요.'); return }
    setModal({ type, reason:'', channel:'이메일' })
  }

  function handleConfirm() {
    if (modal.type !== 'notify' && !modal.reason.trim()) { alert('처리 사유를 입력해주세요.'); return }
    const ids = selectedIds
    if (modal.type === 'deactivate') {
      setData(prev => prev.map(a => ids.has(a.id) ? { ...a, status:'inactive' } : a))
      alert(`${ids.size}개 계정이 비활성화되었습니다.`)
    } else if (modal.type === 'notify') {
      alert(`${ids.size}개 계정에 ${modal.channel} 알림이 발송되었습니다.`)
    } else {
      alert(`${ids.size}개 계정이 유지 처리되었습니다.`)
    }
    setSelectedIds(new Set())
    setModal(null)
  }

  const notifyMessage = '[Wiseaccess IM] 귀하의 계정이 장기 미접속으로 인해 휴면 처리될 예정입니다. 접속하지 않으실 경우 계정이 자동으로 비활성화됩니다. 이 메시지를 받으신 후 30일 이내에 접속해 주시기 바랍니다.'

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 라이프사이클 <b>›</b> 휴면 계정 관리</div>
            <div className={styles.cardTitle}>휴면 계정 관리</div>
          </div>
        </div>

        <div className={styles.cardBody} style={{ flex: 'none' }}>
          {/* 요약 카드 */}
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconOrange}`}>
                <i className="fa-solid fa-user-clock" />
              </div>
              <div>
                <div className={styles.summaryLabel}>90일 이상 미접속</div>
                <div className={styles.summaryValue}>156건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconRed}`}>
                <i className="fa-solid fa-clock" />
              </div>
              <div>
                <div className={styles.summaryLabel}>180일 이상</div>
                <div className={styles.summaryValue}>48건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconDarkRed}`}>
                <i className="fa-solid fa-user-slash" />
              </div>
              <div>
                <div className={styles.summaryLabel}>365일 이상</div>
                <div className={styles.summaryValue}>12건</div>
              </div>
            </div>
          </div>

          {/* 자동 정책 설정 패널 */}
          <div className={styles.settingPanel}>
            <div className={styles.settingHeader} onClick={() => setSettingOpen(o => !o)}>
              <span className={styles.settingTitle}>
                <i className="fa-solid fa-gear" />
                자동 비활성화 정책
              </span>
              <i className={`fa-solid fa-chevron-${settingOpen ? 'up' : 'down'}`} style={{ fontSize: 12, color: '#999' }} />
            </div>
            {settingOpen && (
              <>
                {policies.map((p, i) => (
                  <div className={styles.settingRow} key={p.days}>
                    <span className={styles.settingRowLabel}>{p.days}일 미접속 시</span>
                    <select
                      className={styles.settingSelect}
                      value={p.action}
                      onChange={e => setPolicies(prev => prev.map((pp, ii) => ii===i ? { ...pp, action: e.target.value } : pp))}
                    >
                      {POLICY_ACTIONS.map(a => <option key={a}>{a}</option>)}
                    </select>
                    <div className={styles.radioGroup}>
                      <label className={styles.radioLabel}>
                        <input type="radio" name={`policy_${i}`} checked={p.active}
                          onChange={() => setPolicies(prev => prev.map((pp, ii) => ii===i ? { ...pp, active:true } : pp))}
                        /> 활성화
                      </label>
                      <label className={styles.radioLabel}>
                        <input type="radio" name={`policy_${i}`} checked={!p.active}
                          onChange={() => setPolicies(prev => prev.map((pp, ii) => ii===i ? { ...pp, active:false } : pp))}
                        /> 비활성화
                      </label>
                    </div>
                  </div>
                ))}
                <div className={styles.settingFooter}>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => alert('정책이 저장되었습니다.')}>
                    <i className="fa-solid fa-floppy-disk" /> 정책 저장
                  </button>
                </div>
              </>
            )}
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
              {t.label}
              <span className={styles.tabCount}>{tabCounts[i]}</span>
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
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
              <i className="fa-solid fa-magnifying-glass" /> 검색
            </button>
            <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>초기화</button>
          </div>

          {/* 결과 + 액션 */}
          <div className={styles.resultRow}>
            <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>
            <div className={styles.actionGroup}>
              <button className={`${styles.btn} ${styles.btnDanger}`} onClick={() => openModal('deactivate')} disabled={selectedIds.size === 0}>
                <i className="fa-solid fa-ban" /> 비활성화
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => openModal('notify')} disabled={selectedIds.size === 0}>
                <i className="fa-solid fa-bell" /> 알림 발송
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => openModal('keep')} disabled={selectedIds.size === 0}>
                유지 처리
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
                  <th>미접속 기간</th>
                  <th>마지막 접속일</th>
                  <th>보유 역할 수</th>
                  <th>계정 상태</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={10} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                ) : rows.map(a => (
                  <tr key={a.id}>
                    <td><input type="checkbox" checked={selectedIds.has(a.id)} onChange={() => toggleRow(a.id)} /></td>
                    <td className={styles.userId}>{a.id}</td>
                    <td>{a.name}</td>
                    <td>{a.dept}</td>
                    <td><TypeTag type={a.type} /></td>
                    <td><DormantPeriod days={a.dormantDays} /></td>
                    <td style={{ fontSize: 11, color: '#b0b0b0' }}>{a.lastLogin}</td>
                    <td style={{ textAlign: 'center' }}>{a.roleCount}</td>
                    <td><StatusTag status={a.status} /></td>
                    <td>
                      <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`}
                        onClick={() => { setSelectedIds(new Set([a.id])); setModal({ type:'deactivate', reason:'', channel:'이메일' }) }}>
                        처리
                      </button>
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

      {/* 비활성화/유지 모달 */}
      {modal && modal.type !== 'notify' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              {modal.type === 'deactivate'
                ? <><i className="fa-solid fa-ban" style={{ color:'#dc2626' }} /> 비활성화</>
                : <><i className="fa-solid fa-circle-check" style={{ color:'#059669' }} /> 유지 처리</>}
            </div>
            <div className={styles.modalBody}>
              선택한 <strong>{selectedIds.size}</strong>개 계정을 {modal.type === 'deactivate' ? '비활성화' : '유지 처리'}하시겠습니까?
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>처리 사유 <span className={styles.req}>*</span></label>
              <textarea className={styles.formTextarea} placeholder="처리 사유를 입력해주세요."
                value={modal.reason} onChange={e => setModal(m => ({ ...m, reason: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${modal.type === 'deactivate' ? styles.btnRed : styles.btnPrimary}`} onClick={handleConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 알림 발송 모달 */}
      {modal && modal.type === 'notify' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              <i className="fa-solid fa-bell" style={{ color:'#f7941d' }} /> 휴면 계정 접속 알림 발송
            </div>
            <div className={styles.modalBody}>
              선택한 <strong>{selectedIds.size}</strong>개 계정에 접속 요청 알림을 발송합니다.
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>알림 채널</label>
              <div className={styles.channelGroup}>
                {['이메일','SMS','이메일+SMS'].map(ch => (
                  <label key={ch} className={styles.channelLabel}>
                    <input type="radio" name="channel" checked={modal.channel === ch}
                      onChange={() => setModal(m => ({ ...m, channel: ch }))} />
                    {ch}
                  </label>
                ))}
              </div>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>메시지 미리보기</label>
              <textarea className={styles.formTextareaReadonly} readOnly value={notifyMessage} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleConfirm}>
                <i className="fa-solid fa-paper-plane" /> 발송
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
