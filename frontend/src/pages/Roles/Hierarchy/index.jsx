import { useState } from 'react'
import styles from './Hierarchy.module.css'

const HIERARCHY = [
  {
    group: '비즈니스 역할', groupType: 'business',
    roles: [
      { id:'ROLE_FINANCE_MGR', name:'재무 관리자', riskLevel:'high', sodConflict:true,
        children:[{ id:'ROLE_PURCHASING', name:'구매 담당자', riskLevel:'medium', sodConflict:true, children:[] }] },
      { id:'ROLE_HR_VIEWER', name:'HR 조회자', riskLevel:'low', sodConflict:false, children:[] },
      { id:'ROLE_ERP_USER', name:'ERP 일반 사용자', riskLevel:'low', sodConflict:false, children:[] },
    ]
  },
  {
    group: 'IT 역할', groupType: 'it',
    roles: [
      { id:'ROLE_ERP_ADMIN', name:'ERP 관리자', riskLevel:'critical', sodConflict:true,
        children:[{ id:'ROLE_DB_ADMIN', name:'DB 관리자', riskLevel:'critical', sodConflict:true, children:[] }] },
      { id:'ROLE_DB_READER', name:'DB 읽기 전용', riskLevel:'medium', sodConflict:false, children:[] },
    ]
  },
  {
    group: '앱 역할', groupType: 'app',
    roles: [
      { id:'ROLE_MES_VIEWER', name:'MES 조회자', riskLevel:'low', sodConflict:false, children:[] },
    ]
  },
]

const ROLE_META = {
  'ROLE_FINANCE_MGR': { desc:'재무 시스템 전체 접근 및 승인 권한', owner:'권수완', status:'active', type:'business' },
  'ROLE_HR_VIEWER': { desc:'HR 포털 읽기 전용 접근', owner:'신재호', status:'active', type:'business' },
  'ROLE_ERP_ADMIN': { desc:'ERP 시스템 관리자 전체 권한', owner:'김병태', status:'active', type:'it' },
  'ROLE_ERP_USER': { desc:'ERP 기본 업무 처리 권한', owner:'변병윤', status:'active', type:'app' },
  'ROLE_DB_READER': { desc:'운영 DB 읽기 전용 접근', owner:'김영수', status:'active', type:'it' },
  'ROLE_DB_ADMIN': { desc:'운영 DB 전체 제어 권한', owner:'김병태', status:'active', type:'it' },
  'ROLE_MES_VIEWER': { desc:'MES 시스템 읽기 접근', owner:'이은숙', status:'active', type:'app' },
  'ROLE_PURCHASING': { desc:'구매 요청 및 승인 권한', owner:'권오영', status:'inactive', type:'business' },
}

const ROLE_ENTITLEMENTS = {
  'ROLE_FINANCE_MGR': {
    direct: ['ERP.FINANCE.READ','ERP.FINANCE.APPROVE','SAP.GL.POST','SAP.GL.APPROVE'],
    inherited: [{ perm:'COMMON.LOGIN', from:'(공통)' }, { perm:'ERP.BASIC.READ', from:'ERP 일반 사용자' }],
  },
  'ROLE_ERP_ADMIN': {
    direct: ['ERP.ADMIN.ALL','ERP.USER.MANAGE','ERP.CONFIG.EDIT'],
    inherited: [{ perm:'COMMON.LOGIN', from:'(공통)' }],
  },
  'ROLE_HR_VIEWER': {
    direct: ['HR.EMPLOYEE.READ','HR.ORG.READ'],
    inherited: [{ perm:'COMMON.LOGIN', from:'(공통)' }],
  },
  'ROLE_DB_ADMIN': {
    direct: ['DB.ALL','DB.SCHEMA.CREATE','DB.USER.MANAGE'],
    inherited: [{ perm:'DB.READ', from:'DB 읽기 전용' }],
  },
  default: {
    direct: ['COMMON.LOGIN','COMMON.PROFILE.READ'],
    inherited: [],
  },
}

const SOD_PAIRS = {
  'ROLE_FINANCE_MGR': [{ a:'재무 관리자', b:'구매 담당자' }],
  'ROLE_PURCHASING': [{ a:'재무 관리자', b:'구매 담당자' }],
  'ROLE_ERP_ADMIN': [{ a:'ERP 관리자', b:'DB 관리자' }],
  'ROLE_DB_ADMIN': [{ a:'ERP 관리자', b:'DB 관리자' }],
}

function TypeTag({ type }) {
  if (type === 'business') return <span className={`${styles.tag} ${styles.tagBlue}`}>비즈니스</span>
  if (type === 'it') return <span className={`${styles.tag} ${styles.tagPurple}`}>IT</span>
  return <span className={`${styles.tag} ${styles.tagGreen}`}>앱</span>
}

function RiskTag({ level }) {
  const map = { low:styles.tagRiskLow, medium:styles.tagRiskMedium, high:styles.tagRiskHigh, critical:styles.tagRiskCritical }
  const label = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }
  return <span className={`${styles.tag} ${map[level] || styles.tagGray}`}>{label[level] || level}</span>
}

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}>비활성</span>
}

function TreeNode({ node, depth, selectedId, onSelect, openSet, onToggle, query }) {
  const isOpen = openSet.has(node.id)
  const isActive = selectedId === node.id
  const hasChildren = node.children && node.children.length > 0
  const paddingLeft = 16 + depth * 24

  const matchesQuery = query ? (node.name.includes(query) || node.id.includes(query)) : true

  if (query && !matchesQuery && !(node.children?.some(c => c.name.includes(query) || c.id.includes(query)))) {
    return null
  }

  return (
    <>
      <div
        className={`${styles.treeItem} ${isActive ? styles.active : ''}`}
        style={{ paddingLeft }}
        onClick={() => onSelect(node)}
      >
        <span className={styles.treeToggle} onClick={e => { e.stopPropagation(); if (hasChildren) onToggle(node.id) }}>
          {hasChildren ? (isOpen ? '▼' : '▶') : ''}
        </span>
        <i className={`fa-solid fa-shield-halved ${styles.treeIcon}`} />
        <span className={styles.treeName}>{node.name}</span>
        <span className={styles.treeRisk}><RiskTag level={node.riskLevel} /></span>
        {node.sodConflict && <span className={styles.treeSod} title="SoD 충돌"><i className="fa-solid fa-triangle-exclamation" /></span>}
      </div>
      {hasChildren && isOpen && node.children.map(child => (
        <TreeNode key={child.id} node={child} depth={depth + 1}
          selectedId={selectedId} onSelect={onSelect}
          openSet={openSet} onToggle={onToggle} query={query} />
      ))}
    </>
  )
}

export default function RoleHierarchy() {
  const [query, setQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState(null)
  const [openSet, setOpenSet] = useState(() => {
    const s = new Set()
    HIERARCHY.forEach(g => g.roles.forEach(r => { if (r.children?.length) s.add(r.id) }))
    return s
  })

  function toggleOpen(id) {
    setOpenSet(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next })
  }

  const meta = selectedRole ? (ROLE_META[selectedRole.id] || {}) : null
  const ents = selectedRole ? (ROLE_ENTITLEMENTS[selectedRole.id] || ROLE_ENTITLEMENTS.default) : null
  const sod = selectedRole ? (SOD_PAIRS[selectedRole.id] || []) : []

  function getAllChildren(role) {
    const result = []
    function collect(r) { if (r.children) r.children.forEach(c => { result.push(c); collect(c) }) }
    collect(role)
    return result
  }
  const directChildren = selectedRole ? (selectedRole.children || []) : []

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div className={styles.breadcrumb}>역할 관리 <b>›</b> 역할 계층 구조</div>
          <div className={styles.cardTitle}>역할 계층 구조</div>
        </div>

        <div className={styles.splitArea}>
          {/* 트리 패널 */}
          <div className={styles.treePanel}>
            <div className={styles.treePanelSearch}>
              <input type="text" placeholder="역할명 또는 ID 검색..."
                value={query} onChange={e => setQuery(e.target.value)} />
            </div>
            <div className={styles.treeScroll}>
              {HIERARCHY.map(group => (
                <div key={group.group} className={styles.treeGroup}>
                  <div className={styles.treeGroupLabel}>{group.group}</div>
                  {group.roles.map(role => (
                    <TreeNode key={role.id} node={role} depth={0}
                      selectedId={selectedRole?.id} onSelect={setSelectedRole}
                      openSet={openSet} onToggle={toggleOpen} query={query} />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 상세 패널 */}
          <div className={styles.detailPanel}>
            {!selectedRole ? (
              <div className={styles.detailEmpty}>
                <div className={styles.detailEmptyIcon}><i className="fa-solid fa-shield-halved" /></div>
                <span>역할을 선택하면 상세 정보가 표시됩니다</span>
              </div>
            ) : (
              <>
                <div className={styles.detailHero}>
                  <div className={styles.detailHeroName}>{selectedRole.name}</div>
                  <div className={styles.detailHeroTags}>
                    <TypeTag type={meta?.type || 'business'} />
                    <RiskTag level={selectedRole.riskLevel} />
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <div className={styles.detailSectionTitle}>기본 정보</div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailKey}>ID</span>
                    <span className={styles.detailVal}><code style={{ fontSize: 11, color: '#606080' }}>{selectedRole.id}</code></span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailKey}>설명</span>
                    <span className={styles.detailVal}>{meta?.desc || '-'}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailKey}>소유자</span>
                    <span className={styles.detailVal}>{meta?.owner || '-'}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailKey}>상태</span>
                    <span className={styles.detailVal}><StatusTag status={meta?.status || 'active'} /></span>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <div className={styles.detailSectionTitle}>권한(Entitlement)</div>
                  <div className={styles.permLabel}>직접 권한 (Direct)</div>
                  <ul className={styles.permList}>
                    {ents.direct.map(p => (
                      <li key={p} className={styles.permItem}>▸ {p}</li>
                    ))}
                  </ul>
                  {ents.inherited.length > 0 && (
                    <>
                      <div className={styles.permLabel} style={{ marginTop: 10 }}>상속 권한 (Inherited)</div>
                      <ul className={styles.permList}>
                        {ents.inherited.map(e => (
                          <li key={e.perm} className={styles.permItem}>
                            ▸ {e.perm}
                            <span className={styles.permFrom}>상위: {e.from}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                {selectedRole.sodConflict && sod.length > 0 && (
                  <div className={styles.detailSection}>
                    <div className={styles.detailSectionTitle}>SoD 충돌 정보</div>
                    {sod.map((pair, i) => (
                      <div key={i} className={styles.sodConflictPair}>
                        <i className="fa-solid fa-triangle-exclamation" />
                        {pair.a} <span style={{ color: '#c0c0c0' }}>↔</span> {pair.b}
                      </div>
                    ))}
                  </div>
                )}

                {directChildren.length > 0 && (
                  <div className={styles.detailSection}>
                    <div className={styles.detailSectionTitle}>하위 역할</div>
                    {directChildren.map(child => (
                      <div key={child.id} className={styles.childRoleItem}>
                        <i className="fa-solid fa-circle-arrow-right" style={{ color: '#f7941d', fontSize: 11 }} />
                        <span style={{ cursor: 'pointer' }} onClick={() => setSelectedRole(child)}>
                          {child.name}
                        </span>
                        <RiskTag level={child.riskLevel} />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
