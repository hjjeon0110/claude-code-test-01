import { useState } from 'react'
import styles from './Admins.module.css'

const PAGE_SIZE = 10

const MENU_LIST = ['대시보드','계정관리','역할관리','접근관리','라이프사이클','HR동기화','프로비저닝','감사이력','모니터링','시스템관리']
const SYS_LIST  = ['SAP HR','AD 동기화','ERP 시스템','HR 포털','MES 시스템']

const INIT_ADMINS = [
  { id:'admin',     name:'시스템관리자', grade:'최고관리자', lastLogin:'2026-05-21 09:00:12', updatedAt:'2026-01-01', menuAccess:['ALL'], sysAccess:['ALL'] },
  { id:'btkim',     name:'김병태',       grade:'최고관리자', lastLogin:'2026-05-21 09:20:01', updatedAt:'2026-03-15', menuAccess:['ALL'], sysAccess:['ALL'] },
  { id:'swkwon',    name:'권수완',       grade:'중간관리자', lastLogin:'2026-05-21 10:30:00', updatedAt:'2026-04-01', menuAccess:['계정관리','역할관리','접근관리'], sysAccess:['SAP HR','ERP 시스템'] },
  { id:'jhshin',    name:'신재호',       grade:'중간관리자', lastLogin:'2026-05-20 09:00:00', updatedAt:'2026-04-10', menuAccess:['계정관리','HR동기화'], sysAccess:['SAP HR'] },
  { id:'monitor01', name:'모니터담당자', grade:'일반관리자', lastLogin:'2026-05-19 14:00:00', updatedAt:'2026-05-01', menuAccess:['모니터링'], sysAccess:[] },
]

function gradeTag(grade) {
  if (grade === '최고관리자') return <span className={`${styles.tag} ${styles.tagRed}`}><span className={styles.dot}/>최고관리자</span>
  if (grade === '중간관리자') return <span className={`${styles.tag} ${styles.tagOrange}`}><span className={styles.dot}/>중간관리자</span>
  return <span className={`${styles.tag} ${styles.tagBlue}`}><span className={styles.dot}/>일반관리자</span>
}

export default function SystemAdmins() {
  const [admins, setAdmins] = useState(INIT_ADMINS)
  const [searchId,   setSearchId]   = useState('')
  const [searchName, setSearchName] = useState('')
  const [dateFrom,   setDateFrom]   = useState('')
  const [dateTo,     setDateTo]     = useState('')
  const [applied, setApplied] = useState({ id:'', name:'', dateFrom:'', dateTo:'' })
  const [page, setPage] = useState(1)

  // Modals
  const [addModal,    setAddModal]    = useState(false)
  const [editModal,   setEditModal]   = useState(null)  // admin obj
  const [accessModal, setAccessModal] = useState(null)  // admin obj

  // Add form
  const [addForm, setAddForm] = useState({ id:'', name:'', grade:'최고관리자', pw:'', pwConfirm:'' })

  // Edit form
  const [editForm, setEditForm] = useState({ name:'', newPw:'', newPwConfirm:'' })

  // Access form
  const [menuChecks, setMenuChecks] = useState([])
  const [sysChecks,  setSysChecks]  = useState([])

  function handleSearch() {
    setApplied({ id:searchId, name:searchName, dateFrom, dateTo })
    setPage(1)
  }
  function handleReset() {
    setSearchId(''); setSearchName(''); setDateFrom(''); setDateTo('')
    setApplied({ id:'', name:'', dateFrom:'', dateTo:'' })
    setPage(1)
  }

  const filtered = admins.filter(a => {
    if (applied.id   && !a.id.includes(applied.id))     return false
    if (applied.name && !a.name.includes(applied.name)) return false
    if (applied.dateFrom && a.updatedAt < applied.dateFrom) return false
    if (applied.dateTo   && a.updatedAt > applied.dateTo)   return false
    return true
  })
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const pageData   = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE)

  // Add
  function openAdd() {
    setAddForm({ id:'', name:'', grade:'최고관리자', pw:'', pwConfirm:'' })
    setAddModal(true)
  }
  function submitAdd() {
    const { id, name, grade, pw, pwConfirm } = addForm
    if (!id || !name || !grade || !pw || !pwConfirm) { alert('필수 항목을 입력해주세요.'); return }
    if (pw !== pwConfirm) { alert('비밀번호가 일치하지 않습니다.'); return }
    if (grade === '최고관리자') {
      const count = admins.filter(a => a.grade === '최고관리자').length
      if (count >= 2) { alert('최고관리자는 2명까지 생성 가능합니다.'); return }
    }
    const newAdmin = { id, name, grade, lastLogin:'-', updatedAt:'2026-05-21', menuAccess:[], sysAccess:[] }
    setAdmins(prev => [...prev, newAdmin])
    setAddModal(false)
    alert('관리자가 등록되었습니다.')
  }

  // Edit
  function openEdit(a) {
    setEditForm({ name:a.name, newPw:'', newPwConfirm:'' })
    setEditModal(a)
  }
  function submitEdit() {
    const { name, newPw, newPwConfirm } = editForm
    if (!name) { alert('관리자명을 입력해주세요.'); return }
    if (newPw && newPw !== newPwConfirm) { alert('비밀번호가 일치하지 않습니다.'); return }
    setAdmins(prev => prev.map(a => a.id === editModal.id ? { ...a, name, updatedAt:'2026-05-21' } : a))
    setEditModal(null)
    alert('수정되었습니다.')
  }

  // Delete
  function handleDelete(id) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setAdmins(prev => prev.filter(a => a.id !== id))
  }

  // Access
  function openAccess(a) {
    setMenuChecks(a.menuAccess[0] === 'ALL' ? [...MENU_LIST] : [...a.menuAccess])
    setSysChecks(a.sysAccess[0] === 'ALL' ? [...SYS_LIST] : [...a.sysAccess])
    setAccessModal(a)
  }
  function toggleCheck(list, setList, val) {
    setList(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val])
  }
  function submitAccess() {
    setAdmins(prev => prev.map(a => a.id === accessModal.id ? { ...a, menuAccess:menuChecks, sysAccess:sysChecks } : a))
    setAccessModal(null)
    alert('접근 권한이 수정되었습니다.')
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>관리자 계정 관리</b></div>
            <div className={styles.cardTitle}>관리자 계정 관리</div>
          </div>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={openAdd}>
            <i className="fa-solid fa-plus" />
            관리자 신규 등록
          </button>
        </div>
        <div className={styles.cardBody}>
          {/* Search */}
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>관리자 ID</span>
            <input className={styles.sInput} value={searchId} onChange={e=>setSearchId(e.target.value)} placeholder="관리자 ID" style={{width:120}} />
            <span className={styles.sLabel}>이름</span>
            <input className={styles.sInput} value={searchName} onChange={e=>setSearchName(e.target.value)} placeholder="이름" style={{width:100}} />
            <span className={styles.sLabel}>수정일자</span>
            <input type="date" className={styles.sInput} value={dateFrom} onChange={e=>setDateFrom(e.target.value)} />
            <span className={styles.dateSep}>~</span>
            <input type="date" className={styles.sInput} value={dateTo} onChange={e=>setDateTo(e.target.value)} />
            <div className={styles.btnGroup}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}><i className="fa-solid fa-magnifying-glass"/>검색</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}><i className="fa-solid fa-rotate-left"/>초기화</button>
            </div>
          </div>

          {/* Result info */}
          <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>

          {/* Table */}
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>관리자 ID</th>
                  <th>관리자명</th>
                  <th>등급</th>
                  <th>마지막 접속</th>
                  <th>수정일시</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pageData.length === 0 && (
                  <tr><td colSpan={6} style={{textAlign:'center',color:'#999',padding:'24px'}}>데이터가 없습니다.</td></tr>
                )}
                {pageData.map(a => (
                  <tr key={a.id}>
                    <td><b>{a.id}</b></td>
                    <td>{a.name}</td>
                    <td>{gradeTag(a.grade)}</td>
                    <td>{a.lastLogin}</td>
                    <td>{a.updatedAt}</td>
                    <td>
                      <div className={styles.btnGroup}>
                        <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>openEdit(a)}>수정</button>
                        <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleDelete(a.id)}>삭제</button>
                        {a.grade === '중간관리자' && (
                          <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>openAccess(a)}>접근권한</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paging */}
          <div className={styles.paging}>
            <span />
            <div className={styles.pagingGroup}>
              <button className={styles.pg} disabled={page===1} onClick={()=>setPage(p=>p-1)}><i className="fa-solid fa-chevron-left"/></button>
              {Array.from({length:totalPages},(_,i)=>i+1).map(n=>(
                <button key={n} className={`${styles.pg}${n===page?' '+styles.pgOn:''}`} onClick={()=>setPage(n)}>{n}</button>
              ))}
              <button className={styles.pg} disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}><i className="fa-solid fa-chevron-right"/></button>
            </div>
            <span/>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {addModal && (
        <div className={styles.modalOverlay} onClick={()=>setAddModal(false)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-user-plus"/>관리자 신규 등록</div>
            {[
              { label:'관리자 ID', key:'id', type:'text' },
              { label:'관리자명', key:'name', type:'text' },
            ].map(({label,key,type}) => (
              <div className={styles.formRow} key={key}>
                <span className={styles.formLabel}>{label} <span className={styles.req}>*</span></span>
                <input className={styles.formInput} type={type} value={addForm[key]} onChange={e=>setAddForm(p=>({...p,[key]:e.target.value}))} />
              </div>
            ))}
            <div className={styles.formRow}>
              <span className={styles.formLabel}>관리자 등급 <span className={styles.req}>*</span></span>
              <select className={styles.formSelect} value={addForm.grade} onChange={e=>setAddForm(p=>({...p,grade:e.target.value}))}>
                <option>최고관리자</option>
                <option>중간관리자</option>
                <option>일반관리자</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>비밀번호 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} type="password" value={addForm.pw} onChange={e=>setAddForm(p=>({...p,pw:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>비밀번호 확인 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} type="password" value={addForm.pwConfirm} onChange={e=>setAddForm(p=>({...p,pwConfirm:e.target.value}))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitAdd}>등록</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className={styles.modalOverlay} onClick={()=>setEditModal(null)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-pen"/>관리자 수정 — {editModal.id}</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>관리자명 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={editForm.name} onChange={e=>setEditForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>새 비밀번호</span>
              <input className={styles.formInput} type="password" value={editForm.newPw} onChange={e=>setEditForm(p=>({...p,newPw:e.target.value}))} placeholder="변경 시에만 입력" />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>새 비밀번호 확인</span>
              <input className={styles.formInput} type="password" value={editForm.newPwConfirm} onChange={e=>setEditForm(p=>({...p,newPwConfirm:e.target.value}))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setEditModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitEdit}>수정</button>
            </div>
          </div>
        </div>
      )}

      {/* Access Modal */}
      {accessModal && (
        <div className={styles.modalOverlay} onClick={()=>setAccessModal(null)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-shield-halved"/>접근 권한 수정 — {accessModal.name}</div>
            <div className={styles.sectionTitle}>메뉴 접근 권한</div>
            <div className={styles.checkGrid}>
              {MENU_LIST.map(m => (
                <label key={m} className={styles.checkItem}>
                  <input type="checkbox" checked={menuChecks.includes(m)} onChange={()=>toggleCheck(menuChecks,setMenuChecks,m)} />
                  {m}
                </label>
              ))}
            </div>
            <div className={styles.sectionTitle} style={{marginTop:16}}>업무 시스템 접근 권한</div>
            <div className={styles.checkGrid}>
              {SYS_LIST.map(s => (
                <label key={s} className={styles.checkItem}>
                  <input type="checkbox" checked={sysChecks.includes(s)} onChange={()=>toggleCheck(sysChecks,setSysChecks,s)} />
                  {s}
                </label>
              ))}
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setAccessModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitAccess}>저장</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
