import { useState } from 'react'
import styles from './OrgUsers.module.css'

const USERS = [
  { id:'jmbyun', name:'변병윤', email:'jmbyun@example.com', dept:'개발팀', deptId:'dev', title:'선임', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-20 14:30' },
  { id:'ykim', name:'김영수', email:'ykim@example.com', dept:'인프라팀', deptId:'infra', title:'책임', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-21 08:45' },
  { id:'csim', name:'심창수', email:'csim@example.com', dept:'영업팀', deptId:'sales', title:'과장', type:'임직원', status:'inactive', locked:true, updatedAt:'2026-05-21 08:30' },
  { id:'npark', name:'박나은', email:'npark@example.com', dept:'마케팅팀', deptId:'marketing', title:'대리', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-21 08:20' },
  { id:'jmlee', name:'이재민', email:'jmlee@example.com', dept:'개발팀', deptId:'dev', title:'주임', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-20 17:55' },
  { id:'hjjeon', name:'전효준', email:'hjjeon@example.com', dept:'개발팀', deptId:'dev', title:'선임', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-20 16:30' },
  { id:'swkwon', name:'권수완', email:'swkwon@example.com', dept:'재무팀', deptId:'finance', title:'부장', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-20 14:22' },
  { id:'mkjang', name:'장민기', email:'mkjang@example.com', dept:'인프라팀', deptId:'infra', title:'책임', type:'임직원', status:'inactive', locked:false, updatedAt:'2026-05-20 11:05' },
  { id:'oykwon', name:'권오영', email:'oykwon@example.com', dept:'영업팀', deptId:'sales', title:'대리', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-20 10:18' },
  { id:'jhshin', name:'신재호', email:'jhshin@example.com', dept:'경영지원팀', deptId:'mgmt', title:'이사', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-19 15:40' },
  { id:'eslee', name:'이은숙', email:'eslee@example.com', dept:'마케팅팀', deptId:'marketing', title:'과장', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-19 14:12' },
  { id:'btkim', name:'김병태', email:'btkim@example.com', dept:'개발팀', deptId:'dev', title:'수석', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-18 16:45' },
  { id:'yjchoi', name:'최유진', email:'yjchoi@example.com', dept:'재무팀', deptId:'finance', title:'주임', type:'임직원', status:'active', locked:false, updatedAt:'2026-05-18 11:30' },
  { id:'ext_vendor01', name:'홍길동', email:'vendor01@vendor.com', dept:'IT벤더', deptId:'vendor', title:'엔지니어', type:'외부인력', status:'active', locked:false, updatedAt:'2026-05-17 09:30' },
  { id:'sys_batch', name:'배치시스템', email:'', dept:'시스템', deptId:'system', title:'', type:'시스템', status:'active', locked:false, updatedAt:'2026-05-21 03:00' },
]

const ORG_TREE = [
  { id:'all', name:'전체', count:15, children:[
    { id:'dev', name:'개발팀', count:4, children:[] },
    { id:'infra', name:'인프라팀', count:2, children:[] },
    { id:'sales', name:'영업팀', count:2, children:[] },
    { id:'finance', name:'재무팀', count:2, children:[] },
    { id:'marketing', name:'마케팅팀', count:2, children:[] },
    { id:'mgmt', name:'경영지원팀', count:1, children:[] },
    { id:'vendor', name:'IT벤더', count:1, children:[] },
    { id:'system', name:'시스템', count:1, children:[] },
  ]}
]

const PAGE_SIZE = 10

function StatusTag({ status, locked }) {
  if (locked) return <span className={`${styles.tag} ${styles.tagOrange}`}><span className={styles.dot}/>잠금</span>
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>활성</span>
  return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>비활성</span>
}

function TypeTag({ type }) {
  if (type === '임직원') return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type === '외부인력') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

function TreeNode({ node, depth, selectedOrg, onSelect, expanded, onToggle }) {
  const hasChildren = node.children && node.children.length > 0
  const isExpanded = expanded.has(node.id)
  const isActive = selectedOrg === node.id
  const indent = depth * 16

  return (
    <>
      <div
        className={`${styles.treeItem} ${isActive ? styles.active : ''}`}
        style={{ paddingLeft: 12 + indent }}
        onClick={() => onSelect(node.id)}
      >
        {hasChildren ? (
          <span
            className={styles.treeToggle}
            onClick={e => { e.stopPropagation(); onToggle(node.id) }}
          >
            <i className={`fa-solid fa-chevron-${isExpanded ? 'down' : 'right'}`} style={{ fontSize: 9 }} />
          </span>
        ) : (
          <span className={styles.treeToggle} />
        )}
        <i className={`fa-solid ${depth === 0 ? 'fa-building' : 'fa-users'}`} style={{ fontSize: 11, color: isActive ? '#e07800' : '#b0b0b0' }} />
        {node.name}
        <span className={styles.treeCount}>({node.count})</span>
      </div>
      {hasChildren && isExpanded && node.children.map(child => (
        <TreeNode
          key={child.id}
          node={child}
          depth={depth + 1}
          selectedOrg={selectedOrg}
          onSelect={onSelect}
          expanded={expanded}
          onToggle={onToggle}
        />
      ))}
    </>
  )
}

export default function OrgUsers() {
  const [selectedOrg, setSelectedOrg] = useState('all')
  const [expanded, setExpanded] = useState(new Set(['all']))
  const [searchForm, setSearchForm] = useState({ userId: '', userName: '', status: '전체' })
  const [applied, setApplied] = useState({ userId: '', userName: '', status: '전체' })
  const [page, setPage] = useState(1)

  function handleToggle(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function handleOrgSelect(id) {
    setSelectedOrg(id)
    setPage(1)
  }

  function handleSearch() {
    setApplied({ ...searchForm })
    setPage(1)
  }

  function handleReset() {
    setSearchForm({ userId: '', userName: '', status: '전체' })
    setApplied({ userId: '', userName: '', status: '전체' })
    setPage(1)
  }

  const orgName = (() => {
    function find(nodes) {
      for (const n of nodes) {
        if (n.id === selectedOrg) return n.name
        if (n.children) { const r = find(n.children); if (r) return r }
      }
      return '전체'
    }
    return find(ORG_TREE)
  })()

  const filtered = USERS.filter(u => {
    if (selectedOrg !== 'all' && u.deptId !== selectedOrg) return false
    if (applied.userId && !u.id.includes(applied.userId)) return false
    if (applied.userName && !u.name.includes(applied.userName)) return false
    if (applied.status !== '전체') {
      if (applied.status === '활성' && (u.status !== 'active' || u.locked)) return false
      if (applied.status === '비활성' && u.status !== 'inactive') return false
      if (applied.status === '잠금' && !u.locked) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 관리 <b>›</b> 조직별 사용자 조회</div>
            <div className={styles.cardTitle}>조직별 사용자 조회</div>
          </div>
        </div>

        <div className={styles.cardBody}>
          {/* 조직 트리 */}
          <div className={styles.treeWrap}>
            {ORG_TREE.map(node => (
              <TreeNode
                key={node.id}
                node={node}
                depth={0}
                selectedOrg={selectedOrg}
                onSelect={handleOrgSelect}
                expanded={expanded}
                onToggle={handleToggle}
              />
            ))}
          </div>

          {/* 우측 사용자 목록 */}
          <div className={styles.rightPane}>
            <div className={styles.orgLabel}>
              <i className="fa-solid fa-users" style={{ color: '#f7941d' }} />
              {orgName}
              <span className={styles.orgLabelBadge}>· {filtered.length}명</span>
            </div>

            {/* 검색 */}
            <div className={styles.searchWrap}>
              <span className={styles.sLabel}>사용자 ID</span>
              <input className={styles.sInput} placeholder="ID 입력" value={searchForm.userId}
                onChange={e => setSearchForm(f => ({ ...f, userId: e.target.value }))} style={{ width: 110 }} />

              <span className={styles.sLabel}>사용자명</span>
              <input className={styles.sInput} placeholder="이름 입력" value={searchForm.userName}
                onChange={e => setSearchForm(f => ({ ...f, userName: e.target.value }))} style={{ width: 100 }} />

              <span className={styles.sLabel}>상태</span>
              <select className={styles.sInput} value={searchForm.status}
                onChange={e => setSearchForm(f => ({ ...f, status: e.target.value }))} style={{ width: 80 }}>
                {['전체','활성','비활성','잠금'].map(s => <option key={s}>{s}</option>)}
              </select>

              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}>
                <i className="fa-solid fa-magnifying-glass" /> 검색
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}>
                초기화
              </button>
            </div>

            {/* 결과 건수 + 액션 */}
            <div className={styles.resultRow}>
              <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>
              <div className={styles.actionGroup}>
                <button className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={() => alert('사용자 추가 기능은 추후 구현 예정입니다.')}>
                  <i className="fa-solid fa-plus" /> 사용자 추가
                </button>
              </div>
            </div>

            {/* 테이블 */}
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr>
                    <th>사용자 ID</th>
                    <th>사용자명</th>
                    <th>부서명</th>
                    <th>직책</th>
                    <th>사용자 타입</th>
                    <th>상태</th>
                    <th>변경일시</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr><td colSpan={7} className={styles.empty}>해당 조직에 사용자가 없습니다.</td></tr>
                  ) : rows.map(u => (
                    <tr key={u.id}>
                      <td className={styles.userId}>{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.dept || '-'}</td>
                      <td>{u.title || '-'}</td>
                      <td><TypeTag type={u.type} /></td>
                      <td><StatusTag status={u.status} locked={u.locked} /></td>
                      <td style={{ fontSize: 11, color: '#b0b0b0' }}>{u.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 페이지네이션 */}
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
        </div>
      </div>
    </div>
  )
}
