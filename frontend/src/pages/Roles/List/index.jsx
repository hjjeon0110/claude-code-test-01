import { useState } from 'react'
import styles from './List.module.css'

const ROLES = [
  { id:'ROLE_FINANCE_MGR', name:'재무 관리자', type:'business', desc:'재무 시스템 전체 접근 및 승인 권한', entitlements:12, userCount:8, riskLevel:'high', sodConflict:true, lastCertified:'2026-03-15', status:'active', owner:'권수완', createdAt:'2023-01-10' },
  { id:'ROLE_HR_VIEWER', name:'HR 조회자', type:'business', desc:'HR 포털 읽기 전용 접근', entitlements:4, userCount:45, riskLevel:'low', sodConflict:false, lastCertified:'2026-04-01', status:'active', owner:'신재호', createdAt:'2023-02-15' },
  { id:'ROLE_ERP_ADMIN', name:'ERP 관리자', type:'it', desc:'ERP 시스템 관리자 전체 권한', entitlements:28, userCount:3, riskLevel:'critical', sodConflict:true, lastCertified:'2026-01-20', status:'active', owner:'김병태', createdAt:'2022-11-01' },
  { id:'ROLE_ERP_USER', name:'ERP 일반 사용자', type:'app', desc:'ERP 기본 업무 처리 권한', entitlements:8, userCount:124, riskLevel:'low', sodConflict:false, lastCertified:'2026-04-10', status:'active', owner:'변병윤', createdAt:'2023-03-20' },
  { id:'ROLE_DB_READER', name:'DB 읽기 전용', type:'it', desc:'운영 DB 읽기 전용 접근', entitlements:6, userCount:12, riskLevel:'medium', sodConflict:false, lastCertified:'2026-02-28', status:'active', owner:'김영수', createdAt:'2023-06-01' },
  { id:'ROLE_DB_ADMIN', name:'DB 관리자', type:'it', desc:'운영 DB 전체 제어 권한', entitlements:20, userCount:2, riskLevel:'critical', sodConflict:true, lastCertified:'2025-12-01', status:'active', owner:'김병태', createdAt:'2022-08-15' },
  { id:'ROLE_MES_VIEWER', name:'MES 조회자', type:'app', desc:'MES 시스템 읽기 접근', entitlements:5, userCount:67, riskLevel:'low', sodConflict:false, lastCertified:'2026-04-20', status:'active', owner:'이은숙', createdAt:'2023-07-10' },
  { id:'ROLE_PURCHASING', name:'구매 담당자', type:'business', desc:'구매 요청 및 승인 권한', entitlements:10, userCount:18, riskLevel:'medium', sodConflict:true, lastCertified:'2026-03-01', status:'inactive', owner:'권오영', createdAt:'2023-04-05' },
]

const SAMPLE_ENTITLEMENTS = {
  'ROLE_FINANCE_MGR': ['ERP.FINANCE.READ','ERP.FINANCE.APPROVE','SAP.GL.POST','SAP.GL.APPROVE'],
  'ROLE_ERP_ADMIN': ['ERP.ADMIN.ALL','ERP.USER.MANAGE','ERP.CONFIG.EDIT'],
  'ROLE_HR_VIEWER': ['HR.EMPLOYEE.READ','HR.ORG.READ'],
  'ROLE_DB_ADMIN': ['DB.ALL','DB.SCHEMA.CREATE','DB.USER.MANAGE'],
  default: ['COMMON.LOGIN','COMMON.PROFILE.READ'],
}

const PAGE_SIZE = 10
const INIT_FILTER = { name:'', type:'전체', riskLevel:'전체', status:'전체' }
const INIT_ADD = { id:'', name:'', type:'business', riskLevel:'low', parentRole:'', desc:'' }

function TypeTag({ type }) {
  if (type === 'business') return <span className={`${styles.tag} ${styles.tagBlue}`}>비즈니스</span>
  if (type === 'it') return <span className={`${styles.tag} ${styles.tagPurple}`}>IT</span>
  return <span className={`${styles.tag} ${styles.tagGreen}`}>앱</span>
}

function RiskTag({ level }) {
  const map = {
    low: styles.tagRiskLow,
    medium: styles.tagRiskMedium,
    high: styles.tagRiskHigh,
    critical: styles.tagRiskCritical,
  }
  const label = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }
  return <span className={`${styles.tag} ${map[level] || styles.tagGray}`}>{label[level] || level}</span>
}

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
}

export default function RoleList() {
  const [data, setData] = useState(ROLES)
  const [searchForm, setSearchForm] = useState(INIT_FILTER)
  const [applied, setApplied] = useState(INIT_FILTER)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [selectedRole, setSelectedRole] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState(INIT_ADD)
  const [page, setPage] = useState(1)

  function handleSearch() { setApplied({ ...searchForm }); setPage(1) }
  function handleReset() { setSearchForm(INIT_FILTER); setApplied(INIT_FILTER); setPage(1) }

  const filtered = data.filter(r => {
    if (applied.name && !r.name.includes(applied.name) && !r.id.includes(applied.name)) return false
    if (applied.type !== '전체') {
      const map = { '비즈니스':'business', 'IT':'it', '앱':'app' }
      if (r.type !== map[applied.type]) return false
    }
    if (applied.riskLevel !== '전체') {
      const map = { 'Low':'low','Medium':'medium','High':'high','Critical':'critical' }
      if (r.riskLevel !== map[applied.riskLevel]) return false
    }
    if (applied.status !== '전체') {
      if (applied.status === '활성' && r.status !== 'active') return false
      if (applied.status === '비활성' && r.status !== 'inactive') return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function toggleAll() {
    const pageIds = new Set(rows.map(r => r.id))
    const allChecked = rows.every(r => selectedIds.has(r.id))
    if (allChecked) {
      setSelectedIds(prev => { const next = new Set(prev); pageIds.forEach(id => next.delete(id)); return next })
    } else {
      setSelectedIds(prev => { const next = new Set(prev); pageIds.forEach(id => next.add(id)); return next })
    }
  }

  function toggleRow(id) {
    setSelectedIds(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next })
  }

  function handleDelete() {
    if (selectedIds.size === 0) return
    if (!window.confirm(`선택한 ${selectedIds.size}개 역할을 삭제하시겠습니까?`)) return
    setData(prev => prev.filter(r => !selectedIds.has(r.id)))
    if (selectedRole && selectedIds.has(selectedRole.id)) setSelectedRole(null)
    setSelectedIds(new Set())
  }

  function handleAddConfirm() {
    if (!addForm.id || !addForm.name) { alert('역할 ID와 역할명은 필수입니다.'); return }
    const newRole = {
      id: addForm.id, name: addForm.name, type: addForm.type, desc: addForm.desc,
      entitlements: 0, userCount: 0, riskLevel: addForm.riskLevel,
      sodConflict: false, lastCertified: '-', status: 'active',
      owner: '-', createdAt: '2026-05-21',
    }
    setData(prev => [newRole, ...prev])
    setAddForm(INIT_ADD)
    setShowAddModal(false)
  }

  const allPageChecked = rows.length > 0 && rows.every(r => selectedIds.has(r.id))

  function getEntitlements(roleId) {
    return SAMPLE_ENTITLEMENTS[roleId] || SAMPLE_ENTITLEMENTS.default
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>역할 관리 <b>›</b> 역할 목록</div>
            <div className={styles.cardTitle}>역할 목록</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 검색 */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>역할명</span>
            <input className={styles.sInput} placeholder="역할명 또는 ID" value={searchForm.name}
              onChange={e => setSearchForm(f => ({ ...f, name: e.target.value }))} style={{ width: 150 }} />

            <span className={styles.sLabel}>역할 유형</span>
            <select className={styles.sInput} value={searchForm.type}
              onChange={e => setSearchForm(f => ({ ...f, type: e.target.value }))} style={{ width: 90 }}>
              {['전체','비즈니스','IT','앱'].map(s => <option key={s}>{s}</option>)}
            </select>

            <span className={styles.sLabel}>위험 등급</span>
            <select className={styles.sInput} value={searchForm.riskLevel}
              onChange={e => setSearchForm(f => ({ ...f, riskLevel: e.target.value }))} style={{ width: 90 }}>
              {['전체','Low','Medium','High','Critical'].map(s => <option key={s}>{s}</option>)}
            </select>

            <span className={styles.sLabel}>상태</span>
            <select className={styles.sInput} value={searchForm.status}
              onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))} style={{ width: 80 }}>
              {['전체','활성','비활성'].map(s => <option key={s}>{s}</option>)}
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
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setShowAddModal(true)}>
                <i className="fa-solid fa-plus" /> 역할 추가
              </button>
              <button className={`${styles.btn} ${styles.btnDanger}`}
                onClick={handleDelete} disabled={selectedIds.size === 0}>
                선택 삭제
              </button>
            </div>
          </div>

          {/* 메인 영역 */}
          <div className={styles.mainArea}>
            <div className={styles.tableArea}>
              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th style={{ width: 36 }}>
                        <input type="checkbox" checked={allPageChecked} onChange={toggleAll} />
                      </th>
                      <th>역할 ID</th>
                      <th>역할명</th>
                      <th>유형</th>
                      <th>위험 등급</th>
                      <th>권한 수</th>
                      <th>할당 사용자</th>
                      <th>SoD</th>
                      <th>마지막 인증일</th>
                      <th>상태</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={11} className={styles.empty}>검색 결과가 없습니다.</td></tr>
                    ) : rows.map(role => (
                      <tr key={role.id}
                        className={selectedRole?.id === role.id ? styles.selected : ''}
                        onClick={() => setSelectedRole(prev => prev?.id === role.id ? null : role)}>
                        <td onClick={e => e.stopPropagation()}>
                          <input type="checkbox" checked={selectedIds.has(role.id)}
                            onChange={() => toggleRow(role.id)} />
                        </td>
                        <td className={styles.roleId}>{role.id}</td>
                        <td>{role.name}</td>
                        <td><TypeTag type={role.type} /></td>
                        <td><RiskTag level={role.riskLevel} /></td>
                        <td>{role.entitlements}</td>
                        <td>{role.userCount}명</td>
                        <td>
                          {role.sodConflict && (
                            <span className={styles.sodWarn} title="SoD 충돌 역할 보유 사용자 존재">
                              <i className="fa-solid fa-triangle-exclamation" />
                            </span>
                          )}
                        </td>
                        <td style={{ fontSize: 11, color: '#b0b0b0' }}>{role.lastCertified}</td>
                        <td><StatusTag status={role.status} /></td>
                        <td onClick={e => e.stopPropagation()}>
                          <button className={styles.actBtn} onClick={() => setSelectedRole(role)}>수정</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className={styles.paging}>
                  <div className={styles.pagingInfo}>
                    {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length}건
                  </div>
                  <div className={styles.pagingGroup}>
                    <button className={styles.pg} onClick={() => setPage(1)} disabled={page === 1}>«</button>
                    <button className={styles.pg} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button key={p} className={`${styles.pg} ${p === page ? styles.pgOn : ''}`}
                        onClick={() => setPage(p)}>{p}</button>
                    ))}
                    <button className={styles.pg} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
                    <button className={styles.pg} onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
                  </div>
                  <div className={styles.pagingSize}>페이지당 {PAGE_SIZE}건</div>
                </div>
              )}
            </div>

            {/* 드로어 */}
            {selectedRole && (
              <div className={styles.drawer}>
                <div className={styles.drawerHead}>
                  <span className={styles.drawerTitle}>역할 상세</span>
                  <button className={styles.drawerClose} onClick={() => setSelectedRole(null)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>

                <div className={styles.drawerHero}>
                  <div className={styles.drawerShieldIcon}>
                    <i className="fa-solid fa-shield-halved" />
                  </div>
                  <div className={styles.drawerHeroName}>{selectedRole.name}</div>
                  <div className={styles.drawerHeroId}>{selectedRole.id}</div>
                </div>

                <div className={styles.drawerSection}>
                  <div className={styles.drawerSectionTitle}>기본 정보</div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>역할 ID</span>
                    <span className={styles.drawerVal}><code style={{ fontSize: 11, color: '#606080' }}>{selectedRole.id}</code></span>
                  </div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>역할명</span>
                    <span className={styles.drawerVal}>{selectedRole.name}</span>
                  </div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>유형</span>
                    <span className={styles.drawerVal}><TypeTag type={selectedRole.type} /></span>
                  </div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>위험 등급</span>
                    <span className={styles.drawerVal}><RiskTag level={selectedRole.riskLevel} /></span>
                  </div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>소유자</span>
                    <span className={styles.drawerVal}>{selectedRole.owner}</span>
                  </div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>상태</span>
                    <span className={styles.drawerVal}><StatusTag status={selectedRole.status} /></span>
                  </div>
                </div>

                <div className={styles.drawerSection}>
                  <div className={styles.drawerSectionTitle}>인증 정보</div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>마지막 인증일</span>
                    <span className={styles.drawerVal}>{selectedRole.lastCertified}</span>
                  </div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>SoD 충돌</span>
                    <span className={styles.drawerVal}>
                      {selectedRole.sodConflict
                        ? <span className={styles.sodWarnText}><i className="fa-solid fa-triangle-exclamation" /> 충돌 있음</span>
                        : <span className={styles.sodOk}><i className="fa-solid fa-check" /> 없음</span>}
                    </span>
                  </div>
                </div>

                <div className={styles.drawerSection}>
                  <div className={styles.drawerSectionTitle}>권한(Entitlement)</div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>포함 권한 수</span>
                    <span className={styles.drawerVal}>{selectedRole.entitlements}개</span>
                  </div>
                  <ul className={styles.entitlementList}>
                    {getEntitlements(selectedRole.id).slice(0, 4).map(e => (
                      <li key={e} className={styles.entitlementItem}>▸ {e}</li>
                    ))}
                  </ul>
                </div>

                <div className={styles.drawerSection}>
                  <div className={styles.drawerSectionTitle}>할당 현황</div>
                  <div className={styles.drawerRow}>
                    <span className={styles.drawerKey}>할당 사용자 수</span>
                    <span className={styles.drawerVal}>{selectedRole.userCount}명</span>
                  </div>
                  <button className={styles.drawerLinkBtn}
                    onClick={() => window.location.hash = '/roles/assign'}>
                    할당 관리 바로가기 <i className="fa-solid fa-arrow-right" />
                  </button>
                </div>

                <div className={styles.drawerFooter}>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} style={{ flex: 1 }}
                    onClick={() => alert('수정 기능은 추후 구현 예정입니다.')}>수정</button>
                  <button className={`${styles.btn} ${styles.btnOutline}`} style={{ flex: 1 }}
                    onClick={() => alert('비활성화 기능은 추후 구현 예정입니다.')}>비활성화</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 역할 추가 모달 */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>역할 추가</div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>역할 ID<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="예: ROLE_CUSTOM_01"
                value={addForm.id} onChange={e => setAddForm(f => ({ ...f, id: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>역할명<span className={styles.required}> *</span></label>
              <input className={styles.formInput} placeholder="역할 이름 입력"
                value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>역할 유형<span className={styles.required}> *</span></label>
              <select className={styles.formSelect} value={addForm.type}
                onChange={e => setAddForm(f => ({ ...f, type: e.target.value }))}>
                <option value="business">비즈니스</option>
                <option value="it">IT</option>
                <option value="app">앱</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>위험 등급<span className={styles.required}> *</span></label>
              <select className={styles.formSelect} value={addForm.riskLevel}
                onChange={e => setAddForm(f => ({ ...f, riskLevel: e.target.value }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>상위 역할</label>
              <select className={styles.formSelect} value={addForm.parentRole}
                onChange={e => setAddForm(f => ({ ...f, parentRole: e.target.value }))}>
                <option value="">선택 없음</option>
                {data.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>설명</label>
              <textarea className={styles.formTextarea} placeholder="역할 설명 입력"
                value={addForm.desc} onChange={e => setAddForm(f => ({ ...f, desc: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleAddConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
