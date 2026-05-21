import { useState } from 'react'
import styles from './Ip.module.css'

const PAGE_SIZE = 10

const INIT_IP_LIST = [
  { id:1, ip:'192.168.1.50',  adminId:'admin',     desc:'관리서버 접근 허용',           isUsed:true,  updatedAt:'2026-01-15' },
  { id:2, ip:'192.168.1.55',  adminId:'btkim',     desc:'개발팀 관리자 PC',             isUsed:true,  updatedAt:'2026-02-01' },
  { id:3, ip:'192.168.1.60',  adminId:'swkwon',    desc:'재무팀 관리자 PC',             isUsed:true,  updatedAt:'2026-03-10' },
  { id:4, ip:'10.0.0.100',    adminId:'admin',     desc:'VPN 접근',                    isUsed:true,  updatedAt:'2026-04-01' },
  { id:5, ip:'192.168.2.100', adminId:'old_admin', desc:'구 관리자 PC (사용 안 함)', isUsed:false, updatedAt:'2025-12-01' },
]

export default function SystemIp() {
  const [list, setList] = useState(INIT_IP_LIST)
  const [searchIp,    setSearchIp]    = useState('')
  const [searchAdmin, setSearchAdmin] = useState('')
  const [searchUsed,  setSearchUsed]  = useState('전체')
  const [dateFrom,    setDateFrom]    = useState('')
  const [dateTo,      setDateTo]      = useState('')
  const [applied, setApplied] = useState({ ip:'', admin:'', used:'전체', dateFrom:'', dateTo:'' })
  const [page, setPage] = useState(1)

  const [addModal,  setAddModal]  = useState(false)
  const [editModal, setEditModal] = useState(null)

  const emptyForm = { ip:'', adminId:'', desc:'', isUsed:true }
  const [addForm, setAddForm] = useState(emptyForm)
  const [editForm, setEditForm] = useState({ adminId:'', desc:'', isUsed:true })

  let nextId = Math.max(...list.map(i=>i.id)) + 1

  function handleSearch() {
    setApplied({ ip:searchIp, admin:searchAdmin, used:searchUsed, dateFrom, dateTo })
    setPage(1)
  }
  function handleReset() {
    setSearchIp(''); setSearchAdmin(''); setSearchUsed('전체'); setDateFrom(''); setDateTo('')
    setApplied({ ip:'', admin:'', used:'전체', dateFrom:'', dateTo:'' })
    setPage(1)
  }

  const filtered = list.filter(r => {
    if (applied.ip    && !r.ip.includes(applied.ip))          return false
    if (applied.admin && !r.adminId.includes(applied.admin))  return false
    if (applied.used === '사용'   && !r.isUsed)  return false
    if (applied.used === '미사용' &&  r.isUsed)  return false
    if (applied.dateFrom && r.updatedAt < applied.dateFrom)   return false
    if (applied.dateTo   && r.updatedAt > applied.dateTo)     return false
    return true
  })
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const pageData   = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE)

  function submitAdd() {
    const { ip, adminId, desc, isUsed } = addForm
    if (!ip || !adminId) { alert('필수 항목을 입력해주세요.'); return }
    setList(prev => [...prev, { id:nextId++, ip, adminId, desc, isUsed, updatedAt:'2026-05-21' }])
    setAddModal(false)
    alert('등록되었습니다.')
  }

  function openEdit(r) {
    setEditForm({ adminId:r.adminId, desc:r.desc, isUsed:r.isUsed })
    setEditModal(r)
  }
  function submitEdit() {
    if (!editForm.adminId) { alert('관리자 ID를 입력해주세요.'); return }
    setList(prev => prev.map(r => r.id===editModal.id ? { ...r, ...editForm, updatedAt:'2026-05-21' } : r))
    setEditModal(null)
    alert('수정되었습니다.')
  }

  function handleDelete(id) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setList(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>IP 접근 관리</b></div>
            <div className={styles.cardTitle}>IP 접근 관리</div>
          </div>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={()=>{ setAddForm(emptyForm); setAddModal(true) }}>
            <i className="fa-solid fa-plus"/>신규 등록
          </button>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>IP</span>
            <input className={styles.sInput} value={searchIp} onChange={e=>setSearchIp(e.target.value)} placeholder="IP" style={{width:130}} />
            <span className={styles.sLabel}>관리자 ID</span>
            <input className={styles.sInput} value={searchAdmin} onChange={e=>setSearchAdmin(e.target.value)} placeholder="관리자 ID" style={{width:110}} />
            <span className={styles.sLabel}>사용여부</span>
            <select className={styles.sSelect} value={searchUsed} onChange={e=>setSearchUsed(e.target.value)}>
              <option>전체</option><option>사용</option><option>미사용</option>
            </select>
            <span className={styles.sLabel}>수정일자</span>
            <input type="date" className={styles.sInput} value={dateFrom} onChange={e=>setDateFrom(e.target.value)} />
            <span className={styles.dateSep}>~</span>
            <input type="date" className={styles.sInput} value={dateTo} onChange={e=>setDateTo(e.target.value)} />
            <div className={styles.btnGroup}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSearch}><i className="fa-solid fa-magnifying-glass"/>검색</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleReset}><i className="fa-solid fa-rotate-left"/>초기화</button>
            </div>
          </div>

          <div className={styles.resultInfo}>총 <strong>{filtered.length}</strong>건</div>

          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>IP</th>
                  <th>관리자 ID</th>
                  <th>상세설명</th>
                  <th>사용여부</th>
                  <th>수정일시</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pageData.length === 0 && (
                  <tr><td colSpan={6} style={{textAlign:'center',color:'#999',padding:'24px'}}>데이터가 없습니다.</td></tr>
                )}
                {pageData.map(r => (
                  <tr key={r.id}>
                    <td><code style={{fontSize:11}}>{r.ip}</code></td>
                    <td>{r.adminId}</td>
                    <td>{r.desc}</td>
                    <td>
                      {r.isUsed
                        ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>사용</span>
                        : <span className={`${styles.tag} ${styles.tagGray}`}><span className={styles.dot}/>미사용</span>
                      }
                    </td>
                    <td>{r.updatedAt}</td>
                    <td>
                      <div className={styles.btnGroup}>
                        <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>openEdit(r)}>수정</button>
                        <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleDelete(r.id)}>삭제</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.paging}>
            <span/>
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
            <div className={styles.modalTitle}><i className="fa-solid fa-network-wired"/>IP 신규 등록</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>IP <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={addForm.ip} onChange={e=>setAddForm(p=>({...p,ip:e.target.value}))} placeholder="192.168.x.x" />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>관리자 ID <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={addForm.adminId} onChange={e=>setAddForm(p=>({...p,adminId:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>상세설명</span>
              <input className={styles.formInput} value={addForm.desc} onChange={e=>setAddForm(p=>({...p,desc:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>사용여부</span>
              <label className={styles.toggle}>
                <input type="checkbox" checked={addForm.isUsed} onChange={e=>setAddForm(p=>({...p,isUsed:e.target.checked}))} />
                <span className={styles.toggleSlider}/>
              </label>
              <span className={styles.toggleLabel}>{addForm.isUsed ? '사용' : '미사용'}</span>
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
            <div className={styles.modalTitle}><i className="fa-solid fa-pen"/>IP 수정</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>IP</span>
              <div className={styles.formInputRo}>{editModal.ip}</div>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>관리자 ID <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={editForm.adminId} onChange={e=>setEditForm(p=>({...p,adminId:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>상세설명</span>
              <input className={styles.formInput} value={editForm.desc} onChange={e=>setEditForm(p=>({...p,desc:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>사용여부</span>
              <label className={styles.toggle}>
                <input type="checkbox" checked={editForm.isUsed} onChange={e=>setEditForm(p=>({...p,isUsed:e.target.checked}))} />
                <span className={styles.toggleSlider}/>
              </label>
              <span className={styles.toggleLabel}>{editForm.isUsed ? '사용' : '미사용'}</span>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setEditModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitEdit}>수정</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
