import { useState } from 'react'
import styles from './Review.module.css'

const REVIEW_ITEMS_INIT = [
  { id:1, campaign:'Q2 2026 역할 인증', userId:'btkim', userName:'김병태', role:'ERP 관리자', roleType:'it', riskLevel:'critical', lastUsed:'2026-05-20', status:'pending' },
  { id:2, campaign:'Q2 2026 역할 인증', userId:'swkwon', userName:'권수완', role:'재무 관리자', roleType:'business', riskLevel:'high', lastUsed:'2026-05-19', status:'pending' },
  { id:3, campaign:'Q2 2026 역할 인증', userId:'hjjeon', userName:'전효준', role:'ERP 관리자', roleType:'it', riskLevel:'critical', lastUsed:'2026-04-30', status:'pending' },
  { id:4, campaign:'Q2 2026 역할 인증', userId:'eslee', userName:'이은숙', role:'재무 관리자', roleType:'business', riskLevel:'high', lastUsed:'2026-05-15', status:'pending' },
  { id:5, campaign:'HR 시스템 접근 인증', userId:'npark', userName:'박나은', role:'HR 조회자', roleType:'business', riskLevel:'low', lastUsed:'2026-05-21', status:'certified' },
  { id:6, campaign:'HR 시스템 접근 인증', userId:'jmlee', userName:'이재민', role:'HR 조회자', roleType:'business', riskLevel:'low', lastUsed:'2026-05-10', status:'certified' },
]

function RiskTag({ level }) {
  const cls = { low: styles.tagGreen, medium: styles.tagOrange, high: styles.tagRed, critical: styles.tagCritical }
  const label = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }
  return <span className={`${styles.tag} ${cls[level] || styles.tagGray}`}>{label[level] || level}</span>
}

function TypeTag({ type }) {
  if (type === 'it') return <span className={`${styles.tag} ${styles.tagBlue}`}>IT</span>
  return <span className={`${styles.tag} ${styles.tagGreen}`}>비즈니스</span>
}

export default function AccessReview() {
  const [items, setItems] = useState(REVIEW_ITEMS_INIT)
  const [tab, setTab] = useState('pending')
  const [selectedIds, setSelectedIds] = useState(new Set())

  const [modal, setModal] = useState(null) // 'certify' | 'revoke' | 'except'
  const [certComment, setCertComment] = useState('')
  const [revokeReason, setRevokeReason] = useState('')
  const [exceptReason, setExceptReason] = useState('')
  const [exceptExpiry, setExceptExpiry] = useState('')

  const pending = items.filter(i => i.status === 'pending')
  const certified = items.filter(i => i.status === 'certified')
  const revoked = items.filter(i => i.status === 'revoked')

  const currentRows = tab === 'pending' ? pending : tab === 'certified' ? certified : revoked

  function toggleAll() {
    const allChecked = pending.every(i => selectedIds.has(i.id))
    if (allChecked) setSelectedIds(new Set())
    else setSelectedIds(new Set(pending.map(i => i.id)))
  }

  function toggleRow(id) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function doCertify() {
    const targets = Array.from(selectedIds)
    if (targets.length === 0) { alert('인증할 항목을 선택해주세요.'); return }
    setItems(prev => prev.map(i => selectedIds.has(i.id) ? { ...i, status:'certified' } : i))
    setSelectedIds(new Set())
    setModal(null)
  }

  function doRevoke() {
    if (!revokeReason.trim()) { alert('반려 사유를 입력해주세요.'); return }
    setItems(prev => prev.map(i => selectedIds.has(i.id) ? { ...i, status:'revoked' } : i))
    setSelectedIds(new Set())
    setModal(null)
  }

  function doExcept() {
    if (!exceptReason.trim()) { alert('예외 사유를 입력해주세요.'); return }
    alert(`선택한 ${selectedIds.size}건이 예외 처리되었습니다. 만료일: ${exceptExpiry || '미설정'}`)
    setSelectedIds(new Set())
    setModal(null)
  }

  function certifySingle(id) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, status:'certified' } : i))
  }

  function revokeSingle(id) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, status:'revoked' } : i))
  }

  const allPendingChecked = pending.length > 0 && pending.every(i => selectedIds.has(i.id))

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 검토 작업함</div>
            <div className={styles.cardTitle}>검토 작업함</div>
          </div>
        </div>

        {/* 탭 */}
        <div className={styles.tabBar}>
          <button className={`${styles.tabBtn} ${tab === 'pending' ? styles.active : ''}`} onClick={() => { setTab('pending'); setSelectedIds(new Set()) }}>
            미처리
            <span className={`${styles.tabCount} ${styles.tabCountOrange}`}>{pending.length}</span>
          </button>
          <button className={`${styles.tabBtn} ${tab === 'certified' ? styles.active : ''}`} onClick={() => { setTab('certified'); setSelectedIds(new Set()) }}>
            인증
            <span className={`${styles.tabCount} ${styles.tabCountGreen}`}>{certified.length}</span>
          </button>
          <button className={`${styles.tabBtn} ${tab === 'revoked' ? styles.active : ''}`} onClick={() => { setTab('revoked'); setSelectedIds(new Set()) }}>
            반려
            <span className={`${styles.tabCount} ${styles.tabCountGray}`}>{revoked.length}</span>
          </button>
        </div>

        <div className={styles.cardBody}>
          {tab === 'pending' && (
            <div className={styles.actionRow}>
              <button className={`${styles.btn} ${styles.btnGreen}`}
                disabled={selectedIds.size === 0}
                onClick={() => { setCertComment(''); setModal('certify') }}>
                <i className="fa-solid fa-check" /> 전체 인증 (Bulk Certify)
              </button>
              <button className={`${styles.btn} ${styles.btnDanger}`}
                disabled={selectedIds.size === 0}
                onClick={() => { setRevokeReason(''); setModal('revoke') }}>
                <i className="fa-solid fa-xmark" /> 선택 반려
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`}
                disabled={selectedIds.size === 0}
                onClick={() => { setExceptReason(''); setExceptExpiry(''); setModal('except') }}>
                <i className="fa-solid fa-exclamation" /> 선택 예외처리
              </button>
              <div className={styles.resultInfo}>총 <strong>{pending.length}</strong>건 미처리</div>
            </div>
          )}

          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                {tab === 'pending' ? (
                  <tr>
                    <th style={{ width:36 }}>
                      <input type="checkbox" checked={allPendingChecked} onChange={toggleAll} />
                    </th>
                    <th>캠페인명</th>
                    <th>사용자</th>
                    <th>역할명</th>
                    <th>유형</th>
                    <th>위험 등급</th>
                    <th>마지막 사용</th>
                    <th>Action</th>
                  </tr>
                ) : (
                  <tr>
                    <th>캠페인명</th>
                    <th>사용자</th>
                    <th>역할명</th>
                    <th>유형</th>
                    <th>위험 등급</th>
                    <th>마지막 사용</th>
                    <th>처리 결과</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {currentRows.length === 0 ? (
                  <tr><td colSpan={tab === 'pending' ? 8 : 7} className={styles.empty}>항목이 없습니다.</td></tr>
                ) : currentRows.map(item => (
                  <tr key={item.id}>
                    {tab === 'pending' && (
                      <td><input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleRow(item.id)} /></td>
                    )}
                    <td style={{ fontSize:11, color:'#606080' }}>{item.campaign}</td>
                    <td>
                      <div style={{ fontWeight:500 }}>{item.userName}</div>
                      <div style={{ fontSize:10, color:'#b0b0b0' }}>{item.userId}</div>
                    </td>
                    <td>{item.role}</td>
                    <td><TypeTag type={item.roleType} /></td>
                    <td><RiskTag level={item.riskLevel} /></td>
                    <td style={{ fontSize:11, color:'#b0b0b0' }}>{item.lastUsed}</td>
                    {tab === 'pending' ? (
                      <td style={{ display:'flex', gap:4 }}>
                        <button className={`${styles.btn} ${styles.btnGreen} ${styles.btnSm}`} onClick={() => certifySingle(item.id)}>인증</button>
                        <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={() => revokeSingle(item.id)}>반려</button>
                      </td>
                    ) : (
                      <td>
                        {item.status === 'certified'
                          ? <span className={styles.certifiedBadge}><i className="fa-solid fa-circle-check" />인증</span>
                          : <span className={styles.revokedBadge}><i className="fa-solid fa-circle-xmark" />반려</span>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 일괄 인증 모달 */}
      {modal === 'certify' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-circle-check" style={{ color:'#059669' }} /> 일괄 인증 확인</div>
            <div className={styles.modalDesc}>
              선택한 <strong>{selectedIds.size}</strong>개 항목을 인증하시겠습니까?<br />인증 후 취소할 수 없습니다.
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>인증 의견</label>
              <textarea className={styles.formTextarea} placeholder="인증 의견 입력 (선택)"
                value={certComment} onChange={e => setCertComment(e.target.value)} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnGreen}`} onClick={doCertify}>인증 확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 반려 모달 */}
      {modal === 'revoke' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-circle-xmark" style={{ color:'#dc2626' }} /> 반려</div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>반려 사유<span className={styles.req}> *</span></label>
              <textarea className={styles.formTextarea} placeholder="반려 사유를 입력해주세요 (필수)"
                value={revokeReason} onChange={e => setRevokeReason(e.target.value)} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnDanger}`} style={{ background:'#dc2626', color:'#fff' }} onClick={doRevoke}>반려</button>
            </div>
          </div>
        </div>
      )}

      {/* 예외 처리 모달 */}
      {modal === 'except' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-exclamation-triangle" style={{ color:'#7c3aed' }} /> 예외 처리</div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>예외 사유<span className={styles.req}> *</span></label>
              <textarea className={styles.formTextarea} placeholder="예외 처리 사유를 입력해주세요 (필수)"
                value={exceptReason} onChange={e => setExceptReason(e.target.value)} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>예외 만료일</label>
              <input className={styles.formInput} type="date"
                value={exceptExpiry} onChange={e => setExceptExpiry(e.target.value)} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={doExcept}>예외 적용</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
