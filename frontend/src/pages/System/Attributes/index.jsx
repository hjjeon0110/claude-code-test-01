import { useState, Fragment } from 'react'
import styles from './Attributes.module.css'

const PAGE_SIZE = 10

const DATA_TYPES = ['STRING','NUMBER','DATE','BOOLEAN','COMPLEX']
const ATTR_LINKS = ['userId','userName','deptCode','email','status','DIRECT_INPUT']
const USAGES     = ['공통','사용자','조직']
const SCREEN_TYPES = ['text','select','checkbox','radio']

const INIT_ATTRS = [
  { id:'userId',    name:'사용자 ID', dataType:'STRING', length:50,  attrLink:'userId',      usage:'공통', sortOrder:1, subAttrs:[] },
  { id:'userName',  name:'사용자명',  dataType:'STRING', length:100, attrLink:'userName',    usage:'공통', sortOrder:2, subAttrs:[] },
  { id:'deptCode',  name:'부서코드',  dataType:'STRING', length:20,  attrLink:'deptCode',    usage:'공통', sortOrder:3, subAttrs:[] },
  { id:'deptName',  name:'부서명',    dataType:'STRING', length:100, attrLink:'deptName',    usage:'공통', sortOrder:4, subAttrs:[] },
  { id:'email',     name:'이메일',    dataType:'STRING', length:200, attrLink:'email',       usage:'사용자', sortOrder:5,
    subAttrs:[
      { id:'email.value',   name:'이메일 값',   dataType:'STRING',  length:200,  attrLink:'email',        usage:'사용자', sortOrder:1 },
      { id:'email.primary', name:'기본 이메일', dataType:'BOOLEAN', length:null, attrLink:'DIRECT_INPUT', usage:'사용자', sortOrder:2 },
    ]
  },
  { id:'status',    name:'계정 상태', dataType:'STRING', length:20,  attrLink:'status',      usage:'공통', sortOrder:6, subAttrs:[] },
  { id:'empNo',     name:'사원번호',  dataType:'STRING', length:20,  attrLink:'DIRECT_INPUT',usage:'사용자', sortOrder:7, subAttrs:[] },
  { id:'titleCode', name:'직책코드',  dataType:'STRING', length:20,  attrLink:'DIRECT_INPUT',usage:'사용자', sortOrder:8, subAttrs:[] },
]

function typeTag(type) {
  const map = { STRING:styles.tagBlue, NUMBER:styles.tagGreen, DATE:styles.tagOrange, BOOLEAN:styles.tagPurple, COMPLEX:styles.tagGray }
  return <span className={`${styles.tag} ${map[type]||styles.tagGray}`}>{type}</span>
}

const emptyAddForm = { id:'', name:'', attrLink:'userId', usage:'공통', dataType:'STRING', length:'', sortOrder:'', useSeq:false, seqPrefix:'', seqInit:'' }
const emptyEditForm = { name:'', attrLink:'userId', usage:'공통', dataType:'STRING', length:'', sortOrder:'', screenType:'text' }
const emptySubForm  = { id:'', name:'', attrLink:'', usage:'공통', dataType:'STRING', length:'', sortOrder:'' }

export default function SystemAttributes() {
  const [attrs, setAttrs] = useState(INIT_ATTRS)
  const [searchId,   setSearchId]   = useState('')
  const [searchName, setSearchName] = useState('')
  const [searchType, setSearchType] = useState('전체')
  const [applied, setApplied] = useState({ id:'', name:'', type:'전체' })
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState(null)

  // Modals
  const [addModal,    setAddModal]    = useState(false)
  const [editModal,   setEditModal]   = useState(null)
  const [subAddModal, setSubAddModal] = useState(false)
  const [subEditModal,setSubEditModal]= useState(null) // { attrId, sub }
  const [addForm,  setAddForm]  = useState(emptyAddForm)
  const [editForm, setEditForm] = useState(emptyEditForm)
  const [subForm,  setSubForm]  = useState(emptySubForm)

  function handleSearch() {
    setApplied({ id:searchId, name:searchName, type:searchType })
    setPage(1); setSelectedId(null)
  }
  function handleReset() {
    setSearchId(''); setSearchName(''); setSearchType('전체')
    setApplied({ id:'', name:'', type:'전체' })
    setPage(1); setSelectedId(null)
  }

  const filtered = attrs.filter(a => {
    if (applied.id   && !a.id.includes(applied.id))     return false
    if (applied.name && !a.name.includes(applied.name)) return false
    if (applied.type !== '전체' && a.dataType !== applied.type) return false
    return true
  })
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const pageData   = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE)

  const selectedAttr = attrs.find(a => a.id === selectedId)

  // Add attr
  function submitAdd() {
    const { id, name, dataType } = addForm
    if (!id || !name || !dataType) { alert('필수 항목을 입력해주세요.'); return }
    if (attrs.find(a => a.id === id)) { alert('이미 존재하는 속성 ID입니다.'); return }
    setAttrs(prev => [...prev, { ...addForm, subAttrs:[] }])
    setAddModal(false)
    alert('등록되었습니다.')
  }

  // Edit attr
  function openEdit(a) {
    setEditForm({ name:a.name, attrLink:a.attrLink||'userId', usage:a.usage||'공통', dataType:a.dataType, length:a.length||'', sortOrder:a.sortOrder||'', screenType:'text' })
    setEditModal(a)
  }
  function submitEdit() {
    if (!editForm.name) { alert('속성명을 입력해주세요.'); return }
    setAttrs(prev => prev.map(a => a.id===editModal.id ? { ...a, ...editForm } : a))
    setEditModal(null)
    alert('수정되었습니다.')
  }

  // Delete attr
  function handleDelete(id) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setAttrs(prev => prev.filter(a => a.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  // Sub attr add
  function openSubAdd() {
    setSubForm(emptySubForm)
    setSubAddModal(true)
  }
  function submitSubAdd() {
    const { id, name, dataType } = subForm
    if (!id || !name || !dataType) { alert('필수 항목을 입력해주세요.'); return }
    setAttrs(prev => prev.map(a => {
      if (a.id !== selectedId) return a
      return { ...a, subAttrs: [...a.subAttrs, { ...subForm }] }
    }))
    setSubAddModal(false)
    alert('하위 속성이 등록되었습니다.')
  }

  // Sub attr edit
  function openSubEdit(attrId, sub) {
    setSubForm({ id:sub.id, name:sub.name, attrLink:sub.attrLink||'', usage:sub.usage||'공통', dataType:sub.dataType, length:sub.length||'', sortOrder:sub.sortOrder||'' })
    setSubEditModal({ attrId, sub })
  }
  function submitSubEdit() {
    if (!subForm.name) { alert('속성명을 입력해주세요.'); return }
    setAttrs(prev => prev.map(a => {
      if (a.id !== subEditModal.attrId) return a
      return { ...a, subAttrs: a.subAttrs.map(s => s.id===subEditModal.sub.id ? { ...s, ...subForm } : s) }
    }))
    setSubEditModal(null)
    alert('수정되었습니다.')
  }

  // Sub attr delete
  function handleSubDelete(attrId, subId) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setAttrs(prev => prev.map(a => {
      if (a.id !== attrId) return a
      return { ...a, subAttrs: a.subAttrs.filter(s => s.id !== subId) }
    }))
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>계정 속성 관리</b></div>
            <div className={styles.cardTitle}>계정 속성 관리</div>
          </div>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={()=>{ setAddForm(emptyAddForm); setAddModal(true) }}>
            <i className="fa-solid fa-plus"/>신규 등록
          </button>
        </div>
        <div className={styles.cardBody}>
            <div className={styles.searchWrap}>
              <span className={styles.sLabel}>속성 ID</span>
              <input className={styles.sInput} value={searchId} onChange={e=>setSearchId(e.target.value)} placeholder="속성 ID" style={{width:110}} />
              <span className={styles.sLabel}>속성명</span>
              <input className={styles.sInput} value={searchName} onChange={e=>setSearchName(e.target.value)} placeholder="속성명" style={{width:100}} />
              <span className={styles.sLabel}>속성 타입</span>
              <select className={styles.sSelect} value={searchType} onChange={e=>setSearchType(e.target.value)}>
                <option>전체</option>
                {DATA_TYPES.map(t=><option key={t}>{t}</option>)}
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
                    <th style={{width:36}}/>
                    <th>속성 ID</th>
                    <th>속성명</th>
                    <th>데이터 타입</th>
                    <th>길이</th>
                    <th>속성링크</th>
                    <th>사용구분</th>
                    <th>정렬순서</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.length === 0 && (
                    <tr><td colSpan={8} style={{textAlign:'center',color:'#999',padding:'24px'}}>데이터가 없습니다.</td></tr>
                  )}
                  {pageData.map(a => (
                    <Fragment key={a.id}>
                      <tr className={selectedId===a.id ? styles.expandedRow : ''}>
                        <td style={{textAlign:'center', width:36}}>
                          <button className={styles.expandBtn}
                            onClick={()=>setSelectedId(selectedId===a.id ? null : a.id)}>
                            <i className={`fa-solid fa-chevron-right ${selectedId===a.id ? styles.chevronOpen : ''}`}/>
                          </button>
                        </td>
                        <td><b>{a.id}</b></td>
                        <td>{a.name}</td>
                        <td>{typeTag(a.dataType)}</td>
                        <td>{a.length ?? '-'}</td>
                        <td><code style={{fontSize:11}}>{a.attrLink}</code></td>
                        <td>{a.usage}</td>
                        <td>{a.sortOrder}</td>
                        <td>
                          <div className={styles.btnGroup}>
                            <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>openEdit(a)}>수정</button>
                            <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleDelete(a.id)}>삭제</button>
                          </div>
                        </td>
                      </tr>
                      {selectedId===a.id && (
                        <tr className={styles.accordionRow}>
                          <td colSpan={9}>
                            <div className={styles.accordionBody}>
                              <div className={styles.accordionHeader}>
                                <span className={styles.accordionTitle}>
                                  <i className="fa-solid fa-list" style={{color:'#f7941d', fontSize:11}}/>
                                  하위 속성 — <b>{a.id}</b>
                                  <span className={styles.accordionCount}>{a.subAttrs.length}건</span>
                                </span>
                                <button className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`} onClick={openSubAdd}>
                                  <i className="fa-solid fa-plus"/>하위 속성 등록
                                </button>
                              </div>
                              {a.subAttrs.length === 0 ? (
                                <div className={styles.emptyMsg}>하위 속성이 없습니다.</div>
                              ) : (
                                <table className={styles.subTbl}>
                                  <thead>
                                    <tr>
                                      <th>속성 ID</th>
                                      <th>속성명</th>
                                      <th>데이터 타입</th>
                                      <th>길이</th>
                                      <th>속성링크</th>
                                      <th>사용구분</th>
                                      <th>정렬순서</th>
                                      <th>Action</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {a.subAttrs.map(s => (
                                      <tr key={s.id}>
                                        <td><b>{s.id}</b></td>
                                        <td>{s.name}</td>
                                        <td>{typeTag(s.dataType)}</td>
                                        <td>{s.length ?? '-'}</td>
                                        <td><code style={{fontSize:11}}>{s.attrLink || '-'}</code></td>
                                        <td>{s.usage || '-'}</td>
                                        <td>{s.sortOrder ?? '-'}</td>
                                        <td>
                                          <div className={styles.btnGroup}>
                                            <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>openSubEdit(a.id,s)}>수정</button>
                                            <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleSubDelete(a.id,s.id)}>삭제</button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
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

      {/* Add Attr Modal */}
      {addModal && (
        <div className={styles.modalOverlay} onClick={()=>setAddModal(false)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-plus"/>속성 등록</div>
            {[
              {label:'속성 ID',key:'id',req:true},
              {label:'속성명',key:'name',req:true},
            ].map(({label,key,req}) => (
              <div className={styles.formRow} key={key}>
                <span className={styles.formLabel}>{label} {req&&<span className={styles.req}>*</span>}</span>
                <input className={styles.formInput} value={addForm[key]} onChange={e=>setAddForm(p=>({...p,[key]:e.target.value}))} />
              </div>
            ))}
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성링크</span>
              <select className={styles.formSelect} value={addForm.attrLink} onChange={e=>setAddForm(p=>({...p,attrLink:e.target.value}))}>
                {ATTR_LINKS.map(l=><option key={l}>{l}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>사용구분</span>
              <select className={styles.formSelect} value={addForm.usage} onChange={e=>setAddForm(p=>({...p,usage:e.target.value}))}>
                {USAGES.map(u=><option key={u}>{u}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 타입 <span className={styles.req}>*</span></span>
              <select className={styles.formSelect} value={addForm.dataType} onChange={e=>setAddForm(p=>({...p,dataType:e.target.value}))}>
                {DATA_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 길이</span>
              <input className={styles.formInput} type="number" value={addForm.length} onChange={e=>setAddForm(p=>({...p,length:e.target.value}))} placeholder="50" />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>정렬순서</span>
              <input className={styles.formInput} type="number" value={addForm.sortOrder} onChange={e=>setAddForm(p=>({...p,sortOrder:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>시퀀스 사용여부</span>
              <label className={styles.toggle}>
                <input type="checkbox" checked={addForm.useSeq} onChange={e=>setAddForm(p=>({...p,useSeq:e.target.checked}))} />
                <span className={styles.toggleSlider}/>
              </label>
              <span className={styles.toggleLabel}>{addForm.useSeq?'사용':'미사용'}</span>
            </div>
            {addForm.useSeq && (
              <div className={styles.seqExtra}>
                <div className={styles.seqExtraTitle}>시퀀스 설정</div>
                <div className={styles.formRow} style={{marginBottom:8}}>
                  <span className={styles.formLabel} style={{width:90}}>접두사</span>
                  <input className={styles.formInput} value={addForm.seqPrefix} onChange={e=>setAddForm(p=>({...p,seqPrefix:e.target.value}))} placeholder="USR-" />
                </div>
                <div className={styles.formRow} style={{marginBottom:0}}>
                  <span className={styles.formLabel} style={{width:90}}>초기값</span>
                  <input className={styles.formInput} type="number" value={addForm.seqInit} onChange={e=>setAddForm(p=>({...p,seqInit:e.target.value}))} placeholder="1" />
                </div>
              </div>
            )}
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitAdd}>등록</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Attr Modal */}
      {editModal && (
        <div className={styles.modalOverlay} onClick={()=>setEditModal(null)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-pen"/>속성 수정 — {editModal.id}</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성명 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={editForm.name} onChange={e=>setEditForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성링크</span>
              <select className={styles.formSelect} value={editForm.attrLink} onChange={e=>setEditForm(p=>({...p,attrLink:e.target.value}))}>
                {ATTR_LINKS.map(l=><option key={l}>{l}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>사용구분</span>
              <select className={styles.formSelect} value={editForm.usage} onChange={e=>setEditForm(p=>({...p,usage:e.target.value}))}>
                {USAGES.map(u=><option key={u}>{u}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 타입</span>
              <select className={styles.formSelect} value={editForm.dataType} onChange={e=>setEditForm(p=>({...p,dataType:e.target.value}))}>
                {DATA_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 길이</span>
              <input className={styles.formInput} type="number" value={editForm.length} onChange={e=>setEditForm(p=>({...p,length:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>정렬순서</span>
              <input className={styles.formInput} type="number" value={editForm.sortOrder} onChange={e=>setEditForm(p=>({...p,sortOrder:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>화면 타입</span>
              <select className={styles.formSelect} value={editForm.screenType} onChange={e=>setEditForm(p=>({...p,screenType:e.target.value}))}>
                {SCREEN_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setEditModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitEdit}>수정</button>
            </div>
          </div>
        </div>
      )}

      {/* Sub Add Modal */}
      {subAddModal && (
        <div className={styles.modalOverlay} onClick={()=>setSubAddModal(false)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-plus"/>하위 속성 등록</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성 ID <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={subForm.id} onChange={e=>setSubForm(p=>({...p,id:e.target.value}))} placeholder={`${selectedId}.xxx`} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성명 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={subForm.name} onChange={e=>setSubForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성링크</span>
              <input className={styles.formInput} value={subForm.attrLink} onChange={e=>setSubForm(p=>({...p,attrLink:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 타입 <span className={styles.req}>*</span></span>
              <select className={styles.formSelect} value={subForm.dataType} onChange={e=>setSubForm(p=>({...p,dataType:e.target.value}))}>
                {DATA_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 길이</span>
              <input className={styles.formInput} type="number" value={subForm.length} onChange={e=>setSubForm(p=>({...p,length:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>정렬순서</span>
              <input className={styles.formInput} type="number" value={subForm.sortOrder} onChange={e=>setSubForm(p=>({...p,sortOrder:e.target.value}))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setSubAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitSubAdd}>등록</button>
            </div>
          </div>
        </div>
      )}

      {/* Sub Edit Modal */}
      {subEditModal && (
        <div className={styles.modalOverlay} onClick={()=>setSubEditModal(null)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-pen"/>하위 속성 수정</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성 ID</span>
              <div className={styles.formInputRo}>{subEditModal.sub.id}</div>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성명 <span className={styles.req}>*</span></span>
              <input className={styles.formInput} value={subForm.name} onChange={e=>setSubForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>속성링크</span>
              <input className={styles.formInput} value={subForm.attrLink} onChange={e=>setSubForm(p=>({...p,attrLink:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 타입</span>
              <select className={styles.formSelect} value={subForm.dataType} onChange={e=>setSubForm(p=>({...p,dataType:e.target.value}))}>
                {DATA_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>데이터 길이</span>
              <input className={styles.formInput} type="number" value={subForm.length} onChange={e=>setSubForm(p=>({...p,length:e.target.value}))} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>정렬순서</span>
              <input className={styles.formInput} type="number" value={subForm.sortOrder} onChange={e=>setSubForm(p=>({...p,sortOrder:e.target.value}))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setSubEditModal(null)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitSubEdit}>수정</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
