import { useState } from 'react'
import styles from './Scheduler.module.css'

const PAGE_SIZE = 10
const SCH_TYPES = ['NORMAL','BATCH','REALTIME','PREV_DATA']

const INIT_SCHEDULERS = [
  { id:'SCH-HR-REG',    name:'HR 정규 스케줄러',           type:'NORMAL',    sysIds:'HR-01,HR-02', className:'com.example.scheduler.HrRegularScheduler',   lastRun:'2026-05-21 03:00:12' },
  { id:'SCH-HR-BATCH',  name:'HR 배치 스케줄러',            type:'BATCH',     sysIds:'HR-01',       className:'com.example.scheduler.HrBatchScheduler',      lastRun:'2026-05-21 02:00:05' },
  { id:'SCH-PROV-REG',  name:'프로비저닝 정규 스케줄러',    type:'NORMAL',    sysIds:'PROV-01,PROV-02', className:'com.example.scheduler.ProvRegularScheduler', lastRun:'2026-05-21 04:30:22' },
  { id:'SCH-PROV-RT',   name:'실시간 프로비저닝',           type:'REALTIME',  sysIds:'PROV-01',     className:'com.example.scheduler.RealtimeProvScheduler', lastRun:'2026-05-21 09:12:05' },
  { id:'SCH-PREV-USR',  name:'전일 데이터 — 사용자',        type:'PREV_DATA', sysIds:'HR-01',       className:'com.example.scheduler.PrevUserScheduler',     lastRun:'2026-05-21 01:00:03' },
  { id:'SCH-PREV-ORG',  name:'전일 데이터 — 조직',          type:'PREV_DATA', sysIds:'HR-01',       className:'com.example.scheduler.PrevOrgScheduler',      lastRun:'2026-05-21 01:01:00' },
]

function typeTag(type) {
  if (type==='NORMAL')    return <span className={`${styles.tag} ${styles.tagBlue}`}>{type}</span>
  if (type==='BATCH')     return <span className={`${styles.tag} ${styles.tagPurple}`}>{type}</span>
  if (type==='REALTIME')  return <span className={`${styles.tag} ${styles.tagGreen}`}>{type}</span>
  if (type==='PREV_DATA') return <span className={`${styles.tag} ${styles.tagOrange}`}>{type}</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>{type}</span>
}

const emptyAddForm = { id:'', name:'', type:'NORMAL', sysIds:'', className:'' }

export default function SystemScheduler() {
  const [list, setList] = useState(INIT_SCHEDULERS)
  const [searchId,   setSearchId]   = useState('')
  const [searchName, setSearchName] = useState('')
  const [searchCls,  setSearchCls]  = useState('')
  const [searchType, setSearchType] = useState('전체')
  const [applied, setApplied] = useState({ id:'', name:'', cls:'', type:'전체' })
  const [page, setPage] = useState(1)

  const [addModal,  setAddModal]  = useState(false)
  const [editModal, setEditModal] = useState(null)
  const [addForm,   setAddForm]   = useState(emptyAddForm)
  const [editForm,  setEditForm]  = useState({ name:'', type:'NORMAL', sysIds:'', className:'', lastRun:'' })

  function handleSearch() {
    setApplied({ id:searchId, name:searchName, cls:searchCls, type:searchType })
    setPage(1)
  }
  function handleReset() {
    setSearchId(''); setSearchName(''); setSearchCls(''); setSearchType('전체')
    setApplied({ id:'', name:'', cls:'', type:'전체' })
    setPage(1)
  }

  const filtered = list.filter(r => {
    if (applied.id   && !r.id.includes(applied.id))           return false
    if (applied.name && !r.name.includes(applied.name))       return false
    if (applied.cls  && !r.className.includes(applied.cls))   return false
    if (applied.type !== '전체' && r.type !== applied.type)   return false
    return true
  })
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const pageData   = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE)

  function submitAdd() {
    const { id, name, type, sysIds, className } = addForm
    if (!id || !name || !type || !sysIds || !className) { alert('필수 항목을 입력해주세요.'); return }
    if (list.find(r => r.id === id)) { alert('이미 존재하는 업무 ID입니다.'); return }
    setList(prev => [...prev, { ...addForm, lastRun:'-' }])
    setAddModal(false)
    alert('등록되었습니다.')
  }

  function openEdit(r) {
    setEditForm({ name:r.name, type:r.type, sysIds:r.sysIds, className:r.className, lastRun:r.lastRun })
    setEditModal(r)
  }
  function submitEdit() {
    if (!editForm.name) { alert('업무명을 입력해주세요.'); return }
    setList(prev => prev.map(r => r.id===editModal.id ? { ...r, ...editForm } : r))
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
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>스케줄러 업무 관리</b></div>
            <div className={styles.cardTitle}>스케줄러 업무 관리</div>
          </div>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={()=>{ setAddForm(emptyAddForm); setAddModal(true) }}>
            <i className="fa-solid fa-plus"/>신규 등록
          </button>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.searchWrap}>
            <span className={styles.sLabel}>업무 ID</span>
            <input className={styles.sInput} value={searchId} onChange={e=>setSearchId(e.target.value)} placeholder="업무 ID" style={{width:110}} />
            <span className={styles.sLabel}>업무명</span>
            <input className={styles.sInput} value={searchName} onChange={e=>setSearchName(e.target.value)} placeholder="업무명" style={{width:120}} />
            <span className={styles.sLabel}>Class Name</span>
            <input className={styles.sInput} value={searchCls} onChange={e=>setSearchCls(e.target.value)} placeholder="Class Name" style={{width:140}} />
            <span className={styles.sLabel}>타입</span>
            <select className={styles.sSelect} value={searchType} onChange={e=>setSearchType(e.target.value)}>
              <option>전체</option>
              {SCH_TYPES.map(t=><option key={t}>{t}</option>)}
            </select>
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
                  <th>업무 ID</th>
                  <th>업무명</th>
                  <th>스케줄러 타입</th>
                  <th>업무 시스템 IDs</th>
                  <th>Class Name</th>
                  <th>최근 작업 완료 시간</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pageData.length === 0 && (
                  <tr><td colSpan={7} style={{textAlign:'center',color:'#999',padding:'24px'}}>데이터가 없습니다.</td></tr>
                )}
                {pageData.map(r => (
                  <tr key={r.id}>
                    <td><b>{r.id}</b></td>
                    <td>{r.name}</td>
                    <td>{typeTag(r.type)}</td>
                    <td><code style={{fontSize:11}}>{r.sysIds}</code></td>
                    <td style={{fontFamily:'Courier New,monospace',fontSize:11,maxWidth:220,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.className}</td>
                    <td>{r.lastRun}</td>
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
            <div className={styles.modalTitle}><i className="fa-solid fa-clock"/>스케줄러 업무 등록</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>업무 ID <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={addForm.id} onChange={e=>setAddForm(p=>({...p,id:e.target.value}))} placeholder="SCH-XXX" />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>업무명 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={addForm.name} onChange={e=>setAddForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>배치 타입 <span className={styles.req}>*</span></span>
              <select className={styles.formSelect} value={addForm.type} onChange={e=>setAddForm(p=>({...p,type:e.target.value}))}>
                {SCH_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>업무 시스템 IDs <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={addForm.sysIds} onChange={e=>setAddForm(p=>({...p,sysIds:e.target.value}))} placeholder="HR-01,HR-02" />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>Class Name <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={addForm.className} onChange={e=>setAddForm(p=>({...p,className:e.target.value}))} placeholder="com.example.scheduler.MyScheduler" />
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
            <div className={styles.modalTitle}><i className="fa-solid fa-pen"/>스케줄러 업무 수정 — {editModal.id}</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>업무명 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={editForm.name} onChange={e=>setEditForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>스케줄러 타입 <span className={styles.req}>*</span></span>
              <select className={styles.formSelect} value={editForm.type} onChange={e=>setEditForm(p=>({...p,type:e.target.value}))}>
                {SCH_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>업무 시스템 IDs <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={editForm.sysIds} onChange={e=>setEditForm(p=>({...p,sysIds:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>Class Name <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={editForm.className} onChange={e=>setEditForm(p=>({...p,className:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>최근 조회 시간</span>
              <div className={styles.formInputRo}>{editForm.lastRun}</div>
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
