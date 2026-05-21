import { useState } from 'react'
import styles from './Assign.module.css'

const ROLES = [
  { id:'ROLE_FINANCE_MGR', name:'재무 관리자', riskLevel:'high', sodConflict:true },
  { id:'ROLE_HR_VIEWER', name:'HR 조회자', riskLevel:'low', sodConflict:false },
  { id:'ROLE_ERP_ADMIN', name:'ERP 관리자', riskLevel:'critical', sodConflict:true },
  { id:'ROLE_ERP_USER', name:'ERP 일반 사용자', riskLevel:'low', sodConflict:false },
  { id:'ROLE_DB_READER', name:'DB 읽기 전용', riskLevel:'medium', sodConflict:false },
  { id:'ROLE_DB_ADMIN', name:'DB 관리자', riskLevel:'critical', sodConflict:true },
  { id:'ROLE_MES_VIEWER', name:'MES 조회자', riskLevel:'low', sodConflict:false },
  { id:'ROLE_PURCHASING', name:'구매 담당자', riskLevel:'medium', sodConflict:true },
]

const INIT_ASSIGNMENTS = {
  'ROLE_ERP_ADMIN': [
    { userId:'btkim', userName:'김병태', dept:'개발팀', expiry:'2027-12-31', justification:'ERP 관리 업무', assignedBy:'admin', assignedAt:'2026-01-15' },
    { userId:'hjjeon', userName:'전효준', dept:'개발팀', expiry:'2026-06-01', justification:'프로젝트 임시 권한', assignedBy:'btkim', assignedAt:'2026-04-01' },
    { userId:'swkwon', userName:'권수완', dept:'재무팀', expiry:'2026-05-28', justification:'감사 대응', assignedBy:'admin', assignedAt:'2026-04-28' },
  ],
  'ROLE_FINANCE_MGR': [
    { userId:'swkwon', userName:'권수완', dept:'재무팀', expiry:'2027-12-31', justification:'재무 관리 업무', assignedBy:'admin', assignedAt:'2025-01-10' },
    { userId:'eslee', userName:'이은숙', dept:'마케팅팀', expiry:'2026-07-31', justification:'예산 기획 참여', assignedBy:'swkwon', assignedAt:'2026-03-01' },
  ],
}

const ASSIGN_HISTORY = {
  'ROLE_ERP_ADMIN': [
    { action:'할당', userId:'hjjeon', userName:'전효준', actionBy:'btkim', justification:'프로젝트 임시 권한', actionAt:'2026-04-01 09:30' },
    { action:'제거', userId:'mkjang', userName:'장민기', actionBy:'admin', justification:'퇴직 처리', actionAt:'2026-02-15 14:20' },
    { action:'할당', userId:'btkim', userName:'김병태', actionBy:'admin', justification:'ERP 관리 업무', actionAt:'2026-01-15 10:00' },
  ],
}

const ALL_USERS = [
  { id:'jmbyun', name:'변병윤', dept:'개발팀' },
  { id:'ykim', name:'김영수', dept:'인프라팀' },
  { id:'hjjeon', name:'전효준', dept:'개발팀' },
  { id:'swkwon', name:'권수완', dept:'재무팀' },
  { id:'npark', name:'박나은', dept:'마케팅팀' },
  { id:'jmlee', name:'이재민', dept:'개발팀' },
  { id:'btkim', name:'김병태', dept:'개발팀' },
  { id:'eslee', name:'이은숙', dept:'마케팅팀' },
  { id:'jhshin', name:'신재호', dept:'경영지원팀' },
  { id:'oykwon', name:'권오영', dept:'영업팀' },
]

// SoD: users that hold conflicting roles
const SOD_CONFLICTS = {
  'ROLE_ERP_ADMIN': ['btkim'],
  'ROLE_FINANCE_MGR': ['swkwon'],
}

const TODAY = new Date('2026-05-21')

function getExpiryStatus(expiry) {
  const days = Math.ceil((new Date(expiry) - TODAY) / (1000 * 60 * 60 * 24))
  if (days < 0) return 'expired'
  if (days <= 7) return 'soon'
  return 'normal'
}

function ExpiryCell({ expiry }) {
  const status = getExpiryStatus(expiry)
  if (status === 'expired') return <span className={styles.expiryExpired}>{expiry} (만료)</span>
  if (status === 'soon') return (
    <span className={styles.expirySoon}>
      <i className="fa-solid fa-triangle-exclamation" /> {expiry}
    </span>
  )
  return <span className={styles.expiryNormal}>{expiry}</span>
}

function RiskTag({ level }) {
  const map = { low:styles.tagRiskLow, medium:styles.tagRiskMedium, high:styles.tagRiskHigh, critical:styles.tagRiskCritical }
  const label = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }
  return <span className={`${styles.tag} ${map[level] || ''}`}>{label[level] || level}</span>
}

const INIT_ADD_FORM = { userQuery:'', selectedUser:null, expiry:'', justification:'' }
const INIT_DEL_FORM = { reason:'' }

export default function RoleAssign() {
  const [selectedRole, setSelectedRole] = useState(null)
  const [roleQuery, setRoleQuery] = useState('')
  const [tab, setTab] = useState('assign')
  const [assignments, setAssignments] = useState(INIT_ASSIGNMENTS)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDelModal, setShowDelModal] = useState(false)
  const [addForm, setAddForm] = useState(INIT_ADD_FORM)
  const [delForm, setDelForm] = useState(INIT_DEL_FORM)
  const [userDropdown, setUserDropdown] = useState([])

  const filteredRoles = ROLES.filter(r => !roleQuery || r.name.includes(roleQuery) || r.id.includes(roleQuery))

  const currentAssignments = selectedRole ? (assignments[selectedRole.id] || []) : []
  const currentHistory = selectedRole ? (ASSIGN_HISTORY[selectedRole.id] || []) : []

  const sodConflictIds = selectedRole ? (SOD_CONFLICTS[selectedRole.id] || []) : []
  const sodCount = currentAssignments.filter(a => sodConflictIds.includes(a.userId)).length

  function toggleAll() {
    const allChecked = currentAssignments.every(a => selectedIds.has(a.userId))
    if (allChecked) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(currentAssignments.map(a => a.userId)))
    }
  }

  function toggleRow(uid) {
    setSelectedIds(prev => { const next = new Set(prev); if (next.has(uid)) next.delete(uid); else next.add(uid); return next })
  }

  function handleUserSearch(q) {
    setAddForm(f => ({ ...f, userQuery: q, selectedUser: null }))
    if (!q.trim()) { setUserDropdown([]); return }
    const results = ALL_USERS.filter(u =>
      (u.name.includes(q) || u.id.includes(q)) &&
      !currentAssignments.some(a => a.userId === u.id)
    )
    setUserDropdown(results)
  }

  function selectUser(user) {
    setAddForm(f => ({ ...f, userQuery: `${user.name} (${user.id})`, selectedUser: user }))
    setUserDropdown([])
  }

  function hasSodConflict(user) {
    return user && sodConflictIds.includes(user.id)
  }

  function handleAddConfirm() {
    if (!addForm.selectedUser) { alert('사용자를 검색하여 선택해주세요.'); return }
    if (!addForm.expiry) { alert('만료일을 입력해주세요.'); return }
    if (!addForm.justification.trim()) { alert('할당 사유를 입력해주세요.'); return }

    const newEntry = {
      userId: addForm.selectedUser.id,
      userName: addForm.selectedUser.name,
      dept: addForm.selectedUser.dept,
      expiry: addForm.expiry,
      justification: addForm.justification,
      assignedBy: 'admin',
      assignedAt: '2026-05-21',
    }
    setAssignments(prev => ({
      ...prev,
      [selectedRole.id]: [...(prev[selectedRole.id] || []), newEntry],
    }))
    setAddForm(INIT_ADD_FORM)
    setShowAddModal(false)
    setSelectedIds(new Set())
  }

  function handleDelConfirm() {
    if (!delForm.reason.trim()) { alert('제거 사유를 입력해주세요.'); return }
    setAssignments(prev => ({
      ...prev,
      [selectedRole.id]: (prev[selectedRole.id] || []).filter(a => !selectedIds.has(a.userId)),
    }))
    setSelectedIds(new Set())
    setDelForm(INIT_DEL_FORM)
    setShowDelModal(false)
  }

  const allChecked = currentAssignments.length > 0 && currentAssignments.every(a => selectedIds.has(a.userId))

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div className={styles.breadcrumb}>역할 관리 <b>›</b> 역할-사용자 할당</div>
          <div className={styles.cardTitle}>역할-사용자 할당</div>
        </div>

        <div className={styles.splitArea}>
          {/* 역할 패널 */}
          <div className={styles.rolePanel}>
            <div className={styles.rolePanelSearch}>
              <input type="text" placeholder="역할 검색..."
                value={roleQuery} onChange={e => setRoleQuery(e.target.value)} />
            </div>
            <div className={styles.rolePanelList}>
              {filteredRoles.map(role => {
                const count = (assignments[role.id] || []).length
                return (
                  <div key={role.id}
                    className={`${styles.rolePanelItem} ${selectedRole?.id === role.id ? styles.selected : ''}`}
                    onClick={() => { setSelectedRole(role); setSelectedIds(new Set()); setTab('assign') }}>
                    <i className="fa-solid fa-shield-halved" style={{ fontSize: 12, color: '#c0c0c0', flexShrink: 0 }} />
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{role.name}</span>
                    <span className={styles.rolePanelCount}>{count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 콘텐츠 영역 */}
          <div className={styles.contentArea}>
            {!selectedRole ? (
              <div className={styles.noRole}>
                <div className={styles.noRoleIcon}><i className="fa-solid fa-users" /></div>
                <span>역할을 선택하면 할당된 사용자 목록이 표시됩니다</span>
              </div>
            ) : (
              <>
                <div className={styles.tabBar}>
                  <button className={`${styles.tabBtn} ${tab === 'assign' ? styles.active : ''}`}
                    onClick={() => setTab('assign')}>할당 사용자</button>
                  <button className={`${styles.tabBtn} ${tab === 'history' ? styles.active : ''}`}
                    onClick={() => setTab('history')}>할당 이력</button>
                </div>

                <div className={styles.tabContent}>
                  {tab === 'assign' && (
                    <>
                      <div className={styles.actionRow}>
                        <button className={`${styles.btn} ${styles.btnPrimary}`}
                          onClick={() => { setAddForm(INIT_ADD_FORM); setUserDropdown([]); setShowAddModal(true) }}>
                          <i className="fa-solid fa-plus" /> 사용자 추가
                        </button>
                        <button className={`${styles.btn} ${styles.btnDanger}`}
                          disabled={selectedIds.size === 0}
                          onClick={() => selectedIds.size > 0 && setShowDelModal(true)}>
                          선택 제거
                        </button>
                        {sodCount > 0 && (
                          <span className={styles.sodCount}>
                            <i className="fa-solid fa-triangle-exclamation" />
                            SoD 충돌: {sodCount}건
                          </span>
                        )}
                      </div>

                      <div className={styles.tblWrap}>
                        <table className={styles.tbl}>
                          <thead>
                            <tr>
                              <th style={{ width: 36 }}>
                                <input type="checkbox" checked={allChecked} onChange={toggleAll} />
                              </th>
                              <th>사용자 ID</th>
                              <th>이름</th>
                              <th>부서</th>
                              <th>만료일</th>
                              <th>할당 사유</th>
                              <th>할당자</th>
                              <th>할당일</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentAssignments.length === 0 ? (
                              <tr><td colSpan={8} className={styles.empty}>할당된 사용자가 없습니다.</td></tr>
                            ) : currentAssignments.map(a => (
                              <tr key={a.userId}>
                                <td>
                                  <input type="checkbox" checked={selectedIds.has(a.userId)}
                                    onChange={() => toggleRow(a.userId)} />
                                </td>
                                <td className={styles.userId}>{a.userId}</td>
                                <td>{a.userName}</td>
                                <td>{a.dept}</td>
                                <td><ExpiryCell expiry={a.expiry} /></td>
                                <td style={{ fontSize: 11, color: '#787878', maxWidth: 160 }}>{a.justification}</td>
                                <td style={{ fontSize: 11, color: '#b0b0b0' }}>{a.assignedBy}</td>
                                <td style={{ fontSize: 11, color: '#b0b0b0' }}>{a.assignedAt}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {tab === 'history' && (
                    <div className={styles.tblWrap}>
                      <table className={styles.tbl}>
                        <thead>
                          <tr>
                            <th>작업</th>
                            <th>사용자 ID</th>
                            <th>사용자명</th>
                            <th>처리자</th>
                            <th>사유</th>
                            <th>처리일시</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentHistory.length === 0 ? (
                            <tr><td colSpan={6} className={styles.empty}>이력이 없습니다.</td></tr>
                          ) : currentHistory.map((h, i) => (
                            <tr key={i}>
                              <td>
                                <span className={`${styles.actTag} ${h.action === '할당' ? styles.actAssign : styles.actRemove}`}>
                                  {h.action}
                                </span>
                              </td>
                              <td className={styles.userId}>{h.userId}</td>
                              <td>{h.userName}</td>
                              <td style={{ fontSize: 11, color: '#b0b0b0' }}>{h.actionBy}</td>
                              <td style={{ fontSize: 11, color: '#787878' }}>{h.justification}</td>
                              <td style={{ fontSize: 11, color: '#b0b0b0' }}>{h.actionAt}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 사용자 추가 모달 */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>{selectedRole?.name} — 사용자 추가</div>

            {hasSodConflict(addForm.selectedUser) && (
              <div className={styles.sodBanner}>
                <i className="fa-solid fa-triangle-exclamation" />
                <span>
                  이 사용자는 SoD 충돌 역할을 보유 중입니다. 충돌이 발생합니다. 진행하시겠습니까?
                </span>
              </div>
            )}

            <div className={styles.formRow}>
              <label className={styles.formLabel} style={{ paddingTop: 6 }}>
                사용자<span className={styles.required}> *</span>
              </label>
              <div className={styles.searchWrap}>
                <input className={styles.formInput} placeholder="이름 또는 ID로 검색"
                  value={addForm.userQuery}
                  onChange={e => handleUserSearch(e.target.value)} />
                {userDropdown.length > 0 && (
                  <div className={styles.dropdownList}>
                    {userDropdown.map(u => (
                      <div key={u.id} className={styles.dropdownItem} onClick={() => selectUser(u)}>
                        {u.name} ({u.id}) — {u.dept}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.formRow}>
              <label className={styles.formLabel} style={{ paddingTop: 6 }}>
                만료일<span className={styles.required}> *</span>
              </label>
              <input className={styles.formInput} type="date"
                value={addForm.expiry}
                onChange={e => setAddForm(f => ({ ...f, expiry: e.target.value }))} />
            </div>

            <div className={styles.formRow}>
              <label className={styles.formLabel}>
                할당 사유<span className={styles.required}> *</span>
              </label>
              <textarea className={styles.formTextarea} placeholder="할당 사유를 입력하세요"
                value={addForm.justification}
                onChange={e => setAddForm(f => ({ ...f, justification: e.target.value }))} />
            </div>

            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleAddConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 제거 확인 모달 */}
      {showDelModal && (
        <div className={styles.modalOverlay} onClick={() => setShowDelModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>역할 할당 제거</div>
            <p style={{ fontSize: 13, color: '#3a3a5c', marginBottom: 16 }}>
              선택한 <strong>{selectedIds.size}</strong>명의 역할 할당을 제거하시겠습니까?
            </p>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>
                제거 사유<span className={styles.required}> *</span>
              </label>
              <textarea className={styles.formTextarea} placeholder="제거 사유를 입력하세요 (필수)"
                value={delForm.reason}
                onChange={e => setDelForm(f => ({ ...f, reason: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowDelModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnDanger}`} onClick={handleDelConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
