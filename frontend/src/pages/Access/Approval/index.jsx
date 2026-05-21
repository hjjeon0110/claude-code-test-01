import { useState } from 'react'
import styles from './Approval.module.css'

const PENDING_INIT = [
  { id:'REQ-2026-0521', requester:'박나은', reqType:'역할 추가', target:'ERP 관리자', system:'ERP', riskLevel:'critical', urgent:false, sodConflict:true, justification:'ERP 시스템 관리 업무 수행을 위해 관리자 권한이 필요합니다.', requestedAt:'2026-05-21 09:20', step:'1단계: 역할 소유자' },
  { id:'REQ-2026-0520', requester:'최유진', reqType:'역할 추가', target:'재무 관리자', system:'ERP', riskLevel:'high', urgent:true, sodConflict:false, justification:'분기 결산 업무 긴급 지원', requestedAt:'2026-05-20 16:45', step:'1단계: 역할 소유자' },
  { id:'REQ-2026-0519', requester:'홍길동', reqType:'역할 추가', target:'HR 조회자', system:'HR', riskLevel:'low', urgent:false, sodConflict:false, justification:'HR 데이터 조회 권한 요청', requestedAt:'2026-05-20 14:30', step:'1단계: 역할 소유자' },
  { id:'REQ-2026-0518', requester:'이재민', reqType:'역할 해제', target:'DB 관리자', system:'DB', riskLevel:'critical', urgent:false, sodConflict:false, justification:'프로젝트 종료로 인한 권한 반납', requestedAt:'2026-05-19 11:00', step:'1단계: 역할 소유자' },
]

const COMPLETED_INIT = [
  { id:'REQ-2026-0515', requester:'변병윤', reqType:'역할 추가', target:'ERP 일반 사용자', system:'ERP', result:'승인', processedAt:'2026-05-18 10:30' },
  { id:'REQ-2026-0512', requester:'심창수', reqType:'역할 추가', target:'DB 관리자', system:'DB', result:'반려', processedAt:'2026-05-17 14:20' },
  { id:'REQ-2026-0510', requester:'권오영', reqType:'계정 생성', target:'신규 계정', system:'—', result:'승인', processedAt:'2026-05-16 09:15' },
]

function RiskTag({ level }) {
  const cls = { low: styles.tagGreen, medium: styles.tagOrange, high: styles.tagRed, critical: styles.tagCritical }
  const label = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }
  return <span className={`${styles.tag} ${cls[level] || styles.tagGray}`}>{label[level] || level}</span>
}

function ResultTag({ result }) {
  if (result === '승인') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot} />승인</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot} />반려</span>
}

export default function AccessApproval() {
  const [tab, setTab] = useState('pending')
  const [pending, setPending] = useState(PENDING_INIT)
  const [completed, setCompleted] = useState(COMPLETED_INIT)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [selectedReq, setSelectedReq] = useState(null)

  // 모달 상태
  const [modal, setModal] = useState(null) // 'approve' | 'reject' | 'delegate'
  const [modalTarget, setModalTarget] = useState(null) // single req or null(bulk)
  const [approveComment, setApproveComment] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [delegateTarget, setDelegateTarget] = useState('')
  const [delegatePeriod, setDelegatePeriod] = useState('1주')
  const [delegateReason, setDelegateReason] = useState('')

  function toggleAll() {
    const allChecked = pending.every(r => selectedIds.has(r.id))
    if (allChecked) setSelectedIds(new Set())
    else setSelectedIds(new Set(pending.map(r => r.id)))
  }

  function toggleRow(id) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function openApprove(req) { setModalTarget(req); setApproveComment(''); setModal('approve') }
  function openReject(req) { setModalTarget(req); setRejectReason(''); setModal('reject') }
  function openDelegate() { setDelegateTarget(''); setDelegatePeriod('1주'); setDelegateReason(''); setModal('delegate') }

  function doApprove() {
    const targets = modalTarget ? [modalTarget] : pending.filter(r => selectedIds.has(r.id))
    if (targets.length === 0) { alert('처리할 항목이 없습니다.'); return }
    const now = '2026-05-21 ' + new Date().toTimeString().slice(0, 5)
    const approved = targets.map(r => ({ ...r, result:'승인', processedAt: now }))
    setCompleted(prev => [...approved.map(({ id, requester, reqType, target, system, result, processedAt }) => ({ id, requester, reqType, target, system, result, processedAt })), ...prev])
    setPending(prev => prev.filter(r => !targets.find(t => t.id === r.id)))
    setSelectedIds(new Set())
    if (selectedReq && targets.find(t => t.id === selectedReq.id)) setSelectedReq(null)
    setModal(null)
  }

  function doReject() {
    if (!rejectReason.trim()) { alert('반려 사유를 입력해주세요.'); return }
    const targets = modalTarget ? [modalTarget] : pending.filter(r => selectedIds.has(r.id))
    const now = '2026-05-21 ' + new Date().toTimeString().slice(0, 5)
    setCompleted(prev => [...targets.map(({ id, requester, reqType, target, system }) => ({ id, requester, reqType, target, system, result:'반려', processedAt: now })), ...prev])
    setPending(prev => prev.filter(r => !targets.find(t => t.id === r.id)))
    setSelectedIds(new Set())
    if (selectedReq && targets.find(t => t.id === selectedReq.id)) setSelectedReq(null)
    setModal(null)
  }

  function doDelegate() {
    if (!delegateTarget.trim()) { alert('위임 대상자를 입력해주세요.'); return }
    alert(`선택한 ${selectedIds.size}건이 ${delegateTarget}에게 위임되었습니다.`)
    setModal(null)
  }

  const allPageChecked = pending.length > 0 && pending.every(r => selectedIds.has(r.id))

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 요청 승인함</div>
            <div className={styles.cardTitle}>요청 승인함</div>
          </div>
        </div>

        {/* 탭 */}
        <div className={styles.tabBar}>
          <button className={`${styles.tabBtn} ${tab === 'pending' ? styles.active : ''}`} onClick={() => { setTab('pending'); setSelectedReq(null) }}>
            대기
            <span className={`${styles.tabCount} ${styles.tabCountOrange}`}>{pending.length}</span>
          </button>
          <button className={`${styles.tabBtn} ${tab === 'completed' ? styles.active : ''}`} onClick={() => { setTab('completed'); setSelectedReq(null) }}>
            완료
            <span className={`${styles.tabCount} ${styles.tabCountGray}`}>{completed.length}</span>
          </button>
        </div>

        <div className={styles.mainArea}>
          <div className={styles.tableArea}>
            {tab === 'pending' && (
              <div className={styles.actionRow}>
                <button className={`${styles.btn} ${styles.btnGreen}`}
                  disabled={selectedIds.size === 0}
                  onClick={() => { setModalTarget(null); setApproveComment(''); setModal('approve') }}>
                  <i className="fa-solid fa-check" /> 일괄 승인
                </button>
                <button className={`${styles.btn} ${styles.btnDanger}`}
                  disabled={selectedIds.size === 0}
                  onClick={() => { setModalTarget(null); setRejectReason(''); setModal('reject') }}>
                  <i className="fa-solid fa-xmark" /> 일괄 반려
                </button>
                <button className={`${styles.btn} ${styles.btnOutline}`}
                  disabled={selectedIds.size === 0}
                  onClick={openDelegate}>
                  <i className="fa-solid fa-share" /> 위임
                </button>
                <div className={styles.resultInfo}>총 <strong>{pending.length}</strong>건 대기</div>
              </div>
            )}

            {tab === 'pending' ? (
              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th style={{ width:36 }}>
                        <input type="checkbox" checked={allPageChecked} onChange={toggleAll} />
                      </th>
                      <th>요청번호</th>
                      <th>요청자</th>
                      <th>요청 유형</th>
                      <th>대상 역할/시스템</th>
                      <th>위험 등급</th>
                      <th>긴급</th>
                      <th>요청일</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.length === 0 ? (
                      <tr><td colSpan={9} className={styles.empty}>대기 중인 요청이 없습니다.</td></tr>
                    ) : pending.map(req => (
                      <tr key={req.id}
                        className={selectedReq?.id === req.id ? styles.selectedRow : ''}
                        onClick={() => setSelectedReq(prev => prev?.id === req.id ? null : req)}>
                        <td onClick={e => e.stopPropagation()}>
                          <input type="checkbox" checked={selectedIds.has(req.id)} onChange={() => toggleRow(req.id)} />
                        </td>
                        <td style={{ fontFamily:'monospace', fontSize:11, color:'#606080' }}>{req.id}</td>
                        <td>{req.requester}</td>
                        <td>{req.reqType}</td>
                        <td>{req.target}<br /><span style={{ fontSize:10, color:'#b0b0b0' }}>{req.system}</span></td>
                        <td><RiskTag level={req.riskLevel} /></td>
                        <td>
                          {req.urgent
                            ? <span className={styles.urgentBadge}><i className="fa-solid fa-bolt" />긴급</span>
                            : <span style={{ color:'#ccc', fontSize:11 }}>—</span>}
                        </td>
                        <td style={{ fontSize:11, color:'#b0b0b0' }}>{req.requestedAt}</td>
                        <td onClick={e => e.stopPropagation()} style={{ display:'flex', gap:4 }}>
                          <button className={`${styles.btn} ${styles.btnGreen} ${styles.btnSm}`} onClick={() => openApprove(req)}>승인</button>
                          <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={() => openReject(req)}>반려</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th>요청번호</th>
                      <th>요청자</th>
                      <th>요청 유형</th>
                      <th>대상 역할</th>
                      <th>처리 결과</th>
                      <th>처리일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completed.length === 0 ? (
                      <tr><td colSpan={6} className={styles.empty}>처리된 요청이 없습니다.</td></tr>
                    ) : completed.map(req => (
                      <tr key={req.id}>
                        <td style={{ fontFamily:'monospace', fontSize:11, color:'#606080' }}>{req.id}</td>
                        <td>{req.requester}</td>
                        <td>{req.reqType}</td>
                        <td>{req.target}</td>
                        <td><ResultTag result={req.result} /></td>
                        <td style={{ fontSize:11, color:'#b0b0b0' }}>{req.processedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 드로어 */}
          {selectedReq && tab === 'pending' && (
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
                <div className={styles.drawerRow}><span className={styles.drawerKey}>요청일</span><span className={styles.drawerVal}>{selectedReq.requestedAt}</span></div>
                <div className={styles.drawerRow}>
                  <span className={styles.drawerKey}>긴급 여부</span>
                  <span className={styles.drawerVal}>
                    {selectedReq.urgent ? <span className={styles.urgentBadge}><i className="fa-solid fa-bolt" />긴급</span> : '일반'}
                  </span>
                </div>
              </div>

              <div className={styles.drawerSection}>
                <div className={styles.drawerSectionTitle}>요청 내용</div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>대상 시스템</span><span className={styles.drawerVal}>{selectedReq.system}</span></div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>대상 역할</span><span className={styles.drawerVal}>{selectedReq.target}</span></div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>위험 등급</span><span className={styles.drawerVal}><RiskTag level={selectedReq.riskLevel} /></span></div>
              </div>

              {selectedReq.sodConflict && (
                <div className={styles.drawerSection}>
                  <div className={styles.drawerSectionTitle}>SoD 정보</div>
                  <div className={styles.sodWarnText}>
                    <i className="fa-solid fa-triangle-exclamation" />
                    SoD 충돌이 감지되었습니다. 승인 전 확인이 필요합니다.
                  </div>
                </div>
              )}

              <div className={styles.drawerSection}>
                <div className={styles.drawerSectionTitle}>요청 사유</div>
                <div className={styles.drawerJustification}>{selectedReq.justification}</div>
              </div>

              <div className={styles.drawerSection}>
                <div className={styles.drawerSectionTitle}>승인 단계</div>
                <div className={styles.drawerRow}><span className={styles.drawerKey}>현재 단계</span><span className={styles.drawerVal}>{selectedReq.step} (대기 중)</span></div>
              </div>

              <div className={styles.drawerActionBtns}>
                <button className={`${styles.btn} ${styles.btnGreen}`} style={{ flex:1 }} onClick={() => openApprove(selectedReq)}>
                  <i className="fa-solid fa-check" /> 승인
                </button>
                <button className={`${styles.btn} ${styles.btnDanger}`} style={{ flex:1 }} onClick={() => openReject(selectedReq)}>
                  <i className="fa-solid fa-xmark" /> 반려
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 승인 모달 */}
      {modal === 'approve' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-circle-check" style={{ color:'#059669' }} /> 승인 확인</div>
            <p style={{ fontSize:13, color:'#606080', marginBottom:16 }}>
              {modalTarget ? `"${modalTarget.target}" 요청을 승인하시겠습니까?` : `선택한 ${selectedIds.size}건을 일괄 승인하시겠습니까?`}
            </p>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>승인 의견</label>
              <textarea className={styles.formTextarea} placeholder="승인 의견 입력 (선택)"
                value={approveComment} onChange={e => setApproveComment(e.target.value)} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnGreen}`} onClick={doApprove}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 반려 모달 */}
      {modal === 'reject' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-circle-xmark" style={{ color:'#dc2626' }} /> 반려 확인</div>
            <p style={{ fontSize:13, color:'#606080', marginBottom:16 }}>
              {modalTarget ? `"${modalTarget.target}" 요청을 반려하시겠습니까?` : `선택한 ${selectedIds.size}건을 일괄 반려하시겠습니까?`}
            </p>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>반려 사유<span className={styles.req}> *</span></label>
              <textarea className={styles.formTextarea} placeholder="반려 사유를 입력해주세요 (필수)"
                value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnDanger}`} style={{ background:'#dc2626', color:'#fff' }} onClick={doReject}>반려</button>
            </div>
          </div>
        </div>
      )}

      {/* 위임 모달 */}
      {modal === 'delegate' && (
        <div className={styles.modalOverlay} onClick={() => setModal(null)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-share" style={{ color:'#f7941d' }} /> 위임</div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>위임 대상자<span className={styles.req}> *</span></label>
              <input className={styles.formInput} placeholder="위임 대상자 이름 입력"
                value={delegateTarget} onChange={e => setDelegateTarget(e.target.value)} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>위임 기간</label>
              <select className={styles.formSelect} value={delegatePeriod} onChange={e => setDelegatePeriod(e.target.value)}>
                <option>1주</option><option>2주</option><option>1개월</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>사유</label>
              <textarea className={styles.formTextarea} placeholder="위임 사유 입력 (선택)"
                value={delegateReason} onChange={e => setDelegateReason(e.target.value)} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={doDelegate}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
