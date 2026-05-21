import { useState } from 'react'
import styles from './Orphan.module.css'

const ORPHAN_ACCOUNTS = [
  { id:'retired_kim', name:'김철수', dept:'—', hrGapDays:45, lastLogin:'2026-03-15', roleCount:3, hasHighRisk:true, status:'active' },
  { id:'temp_proj01', name:'프로젝트계정', dept:'IT벤더', hrGapDays:62, lastLogin:'2026-02-20', roleCount:1, hasHighRisk:false, status:'active' },
  { id:'ext_lee99', name:'이영희', dept:'외부', hrGapDays:31, lastLogin:'2026-04-01', roleCount:2, hasHighRisk:true, status:'active' },
  { id:'old_system', name:'구시스템계정', dept:'—', hrGapDays:180, lastLogin:'2025-11-01', roleCount:1, hasHighRisk:false, status:'active' },
  { id:'batch_old', name:'구배치계정', dept:'—', hrGapDays:95, lastLogin:'2025-12-15', roleCount:0, hasHighRisk:false, status:'active' },
  { id:'vendor02', name:'협력업체계정', dept:'IT벤더', hrGapDays:38, lastLogin:'2026-03-28', roleCount:2, hasHighRisk:false, status:'active' },
  { id:'test_acc01', name:'테스트계정1', dept:'—', hrGapDays:120, lastLogin:'2025-12-01', roleCount:0, hasHighRisk:false, status:'active' },
]

const PAGE_SIZE = 10
const INIT_SEARCH = { userId:'', userName:'', dept:'', highRisk:'전체' }
const INIT_SETTING = { hrGapDays:'30', lastLoginDays:'90', cycle:'매일' }

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
}

export default function Orphan() {
  const [data, setData] = useState(ORPHAN_ACCOUNTS)
  const [searchForm, setSearchForm] = useState(INIT_SEARCH)
  const [applied, setApplied] = useState(INIT_SEARCH)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [page, setPage] = useState(1)
  const [settingOpen, setSettingOpen] = useState(true)
  const [setting, setSetting] = useState(INIT_SETTING)
  const [modal, setModal] = useState(null) // { type: '비활성화'|'삭제'|'유지 처리', reason: '' }

  function handleSearch() { setApplied({ ...searchForm }); setPage(1) }
  function handleReset() { setSearchForm(INIT_SEARCH); setApplied(INIT_SEARCH); setPage(1) }

  const filtered = data.filter(a => {
    if (applied.userId && !a.id.includes(applied.userId)) return false
    if (applied.userName && !a.name.includes(applied.userName)) return false
    if (applied.dept && !a.dept.includes(applied.dept)) return false
    if (applied.highRisk === '보유' && !a.hasHighRisk) return false
    if (applied.highRisk === '미보유' && a.hasHighRisk) return false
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

  function openModal(type) {
    if (selectedIds.size === 0) { alert('처리할 계정을 선택해주세요.'); return }
    setModal({ type, reason: '' })
  }

  function handleConfirm() {
    if (!modal.reason.trim()) { alert('처리 사유를 입력해주세요.'); return }
    const ids = selectedIds
    if (modal.type === '삭제') {
      setData(prev => prev.filter(a => !ids.has(a.id)))
    } else if (modal.type === '비활성화') {
      setData(prev => prev.map(a => ids.has(a.id) ? { ...a, status: 'inactive' } : a))
    }
    // 유지 처리는 상태 변경 없이 알림
    alert(`${ids.size}개 계정 ${modal.type} 처리되었습니다.`)
    setSelectedIds(new Set())
    setModal(null)
  }

  const selectedHighRiskCount = [...selectedIds].filter(id => {
    const acc = data.find(a => a.id === id)
    return acc?.hasHighRisk
  }).length

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 라이프사이클 <b>›</b> 고아 계정 관리</div>
            <div className={styles.cardTitle}>고아 계정 관리</div>
          </div>
        </div>

        <div className={styles.cardBody}>
          {/* 요약 카드 */}
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconRed}`}>
                <i className="fa-solid fa-user-xmark" />
              </div>
              <div>
                <div className={styles.summaryLabel}>고아 계정</div>
                <div className={styles.summaryValue}>23건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconOrange}`}>
                <i className="fa-solid fa-triangle-exclamation" />
              </div>
              <div>
                <div className={styles.summaryLabel}>고위험 보유</div>
                <div className={styles.summaryValue}>5건</div>
              </div>
            </div>
            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.summaryIconGreen}`}>
                <i className="fa-solid fa-circle-check" />
              </div>
              <div>
                <div className={styles.summaryLabel}>이번 달 처리</div>
                <div className={styles.summaryValue}>12건</div>
              </div>
            </div>
          </div>

          {/* 탐지 기준 설정 패널 */}
          <div className={styles.settingPanel}>
            <div className={styles.settingHeader} onClick={() => setSettingOpen(o => !o)}>
              <span className={styles.settingTitle}>
                <i className="fa-solid fa-sliders" />
                탐지 기준 설정
              </span>
              <i className={`fa-solid fa-chevron-${settingOpen ? 'up' : 'down'}`} style={{ fontSize: 12, color: '#999' }} />
            </div>
            {settingOpen && (
              <div className={styles.settingBody}>
                <div className={styles.settingRow}>
                  <span>HR 미연동 기준 기간</span>
                  <input
                    className={styles.settingInput}
                    type="number"
                    value={setting.hrGapDays}
                    onChange={e => setSetting(s => ({ ...s, hrGapDays: e.target.value }))}
                  />
                  <span>일 이상</span>
                </div>
                <div className={styles.settingRow}>
                  <span>마지막 접속 기준</span>
                  <input
                    className={styles.settingInput}
                    type="number"
                    value={setting.lastLoginDays}
                    onChange={e => setSetting(s => ({ ...s, lastLoginDays: e.target.value }))}
                  />
                  <span>일 이상</span>
                </div>
                <div className={styles.settingRow}>
                  <span>자동 탐지 주기</span>
                  <select
                    className={styles.settingSelect}
                    value={setting.cycle}
                    onChange={e => setSetting(s => ({ ...s, cycle: e.target.value }))}
                  >
                    {['매일','매주','매월'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <button
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={() => alert('탐지 기준이 저장되었습니다.')}
                >
                  <i className="fa-solid fa-floppy-disk" /> 설정 저장
                </button>
              </div>
            )}
          </div>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>사용자 ID</span>
            <input
              className={styles.sInput}
              placeholder="ID 입력"
              value={searchForm.userId}
              onChange={e => setSearchForm(f => ({ ...f, userId: e.target.value }))}
              style={{ width: 110 }}
            />
            <span className={styles.sLabel}>사용자명</span>
            <input
              className={styles.sInput}
              placeholder="이름 입력"
              value={searchForm.userName}
              onChange={e => setSearchForm(f => ({ ...f, userName: e.target.value }))}
              style={{ width: 100 }}
            />
            <span className={styles.sLabel}>부서명</span>
            <input
              className={styles.sInput}
              placeholder="부서 입력"
              value={searchForm.dept}
              onChange={e => setSearchForm(f => ({ ...f, dept: e.target.value }))}
              style={{ width: 100 }}
            />
            <span className={styles.sLabel}>고위험 역할 보유</span>
            <select
              className={styles.sInput}
              value={searchForm.highRisk}
              onChange={e => setSearchForm(f => ({ ...f, highRisk: e.target.value }))}
              style={{ width: 80 }}
            >
              {['전체','보유','미보유'].map(o => <option key={o}>{o}</option>)}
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
              <button
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={() => openModal('비활성화')}
                disabled={selectedIds.size === 0}
              >
                <i className="fa-solid fa-ban" /> 비활성화
              </button>
              <button
                className={`${styles.btn} ${styles.btnRed}`}
                onClick={() => openModal('삭제')}
                disabled={selectedIds.size === 0}
              >
                <i className="fa-solid fa-trash" /> 삭제
              </button>
              <button
                className={`${styles.btn} ${styles.btnOutline}`}
                onClick={() => openModal('유지 처리')}
                disabled={selectedIds.size === 0}
              >
                유지 처리
              </button>
            </div>
          </div>

          {/* 테이블 */}
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <input type="checkbox" checked={allPageChecked} onChange={toggleAll} />
                  </th>
                  <th>사용자 ID</th>
                  <th>사용자명</th>
                  <th>부서</th>
                  <th>HR 미연동 기간</th>
                  <th>마지막 접속</th>
                  <th>보유 역할 수</th>
                  <th>고위험 보유</th>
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
                    <td style={{ fontWeight: 600, color: a.hrGapDays >= 90 ? '#dc2626' : a.hrGapDays >= 60 ? '#e07800' : '#3a3a5c' }}>
                      {a.hrGapDays}일
                    </td>
                    <td style={{ fontSize: 11, color: '#b0b0b0' }}>{a.lastLogin}</td>
                    <td style={{ textAlign: 'center' }}>{a.roleCount}</td>
                    <td>
                      {a.hasHighRisk
                        ? <span className={styles.riskWarn}><i className="fa-solid fa-triangle-exclamation" /> 있음</span>
                        : <span className={styles.riskNone}>없음</span>}
                    </td>
                    <td><StatusTag status={a.status} /></td>
                    <td>
                      <button
                        className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`}
                        onClick={() => { setSelectedIds(new Set([a.id])); setModal({ type:'비활성화', reason:'' }) }}
                      >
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

      {/* 처리 모달 */}
      {modal && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>
              {modal.type === '비활성화' && <i className="fa-solid fa-ban" style={{ color:'#dc2626' }} />}
              {modal.type === '삭제' && <i className="fa-solid fa-trash" style={{ color:'#dc2626' }} />}
              {modal.type === '유지 처리' && <i className="fa-solid fa-circle-check" style={{ color:'#059669' }} />}
              {modal.type}
            </div>
            <div className={styles.modalBody}>
              선택한 <strong>{selectedIds.size}</strong>개 계정을 <strong>{modal.type}</strong>하시겠습니까?
            </div>
            {selectedHighRiskCount > 0 && (
              <div className={styles.warnBanner}>
                <i className="fa-solid fa-triangle-exclamation" />
                <div className={styles.warnBannerText}>
                  선택한 계정 중 <strong>{selectedHighRiskCount}개</strong>가 고위험 역할을 보유하고 있습니다. 처리 전 역할 회수를 먼저 검토하세요.
                </div>
              </div>
            )}
            <div className={styles.formRow}>
              <label className={styles.formLabel}>처리 사유 <span className={styles.req}>*</span></label>
              <textarea
                className={styles.formTextarea}
                placeholder="처리 사유를 입력해주세요."
                value={modal.reason}
                onChange={e => setModal(m => ({ ...m, reason: e.target.value }))}
              />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button
                className={`${styles.btn} ${modal.type === '유지 처리' ? styles.btnPrimary : styles.btnRed}`}
                onClick={handleConfirm}
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
