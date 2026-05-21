import { useState } from 'react'
import styles from './External.module.css'

const PARENT_MENUS = ['ROOT','EXT_SITE','HELP','ADMIN']

const INIT_SITES = [
  { id:1, menuCode:'EXT_SITE_PAGE_0', menuName:'장기 미접속 사용자',  parentMenu:'EXT_SITE', path:'/ext/dormant',   isExternal:true,  externalUrl:'https://internal.example.com/dormant',   sortOrder:1 },
  { id:2, menuCode:'EXT_SITE_PAGE_1', menuName:'인증서 패스워드 실패', parentMenu:'EXT_SITE', path:'/ext/cert-fail', isExternal:true,  externalUrl:'https://internal.example.com/cert-fail', sortOrder:2 },
  { id:3, menuCode:'HELP_GUIDE',      menuName:'사용자 가이드',        parentMenu:'ROOT',     path:'/ext/guide',    isExternal:true,  externalUrl:'https://docs.example.com/guide',         sortOrder:3 },
]

const emptyForm = { menuCode:'', menuName:'', menuDesc:'', parentMenu:'ROOT', path:'', isExternal:false, externalUrl:'', sortOrder:'' }

export default function SystemExternal() {
  const [sites, setSites] = useState(INIT_SITES)
  const [addModal,  setAddModal]  = useState(false)
  const [editModal, setEditModal] = useState(null)
  const [form,      setForm]      = useState(emptyForm)

  let nextId = Math.max(...sites.map(s=>s.id)) + 1

  function openAdd() {
    setForm(emptyForm)
    setAddModal(true)
  }

  function submitAdd() {
    const { menuCode, menuName, parentMenu } = form
    if (!menuCode || !menuName || !parentMenu) { alert('필수 항목을 입력해주세요.'); return }
    if (sites.find(s => s.menuCode === menuCode)) { alert('이미 존재하는 메뉴코드입니다.'); return }
    setSites(prev => [...prev, { ...form, id:nextId++, sortOrder:Number(form.sortOrder)||0 }])
    setAddModal(false)
    alert('등록되었습니다.')
  }

  function openEdit(s) {
    setForm({ menuCode:s.menuCode, menuName:s.menuName, menuDesc:s.menuDesc||'', parentMenu:s.parentMenu, path:s.path, isExternal:s.isExternal, externalUrl:s.externalUrl||'', sortOrder:s.sortOrder })
    setEditModal(s)
  }

  function submitEdit() {
    const { menuName, parentMenu } = form
    if (!menuName || !parentMenu) { alert('필수 항목을 입력해주세요.'); return }
    setSites(prev => prev.map(s => s.id===editModal.id ? { ...s, ...form, sortOrder:Number(form.sortOrder)||s.sortOrder } : s))
    setEditModal(null)
    alert('수정되었습니다.')
  }

  function handleDelete(id) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setSites(prev => prev.filter(s => s.id !== id))
  }

  function ModalForm({ isEdit }) {
    return (
      <>
        <div className={styles.formRow}>
          <span className={styles.formLabel}>메뉴코드 <span className={styles.req}>*</span></span>
          {isEdit
            ? <div className={styles.formInputRo}>{form.menuCode}</div>
            : <input className={styles.formInput} value={form.menuCode} onChange={e=>setForm(p=>({...p,menuCode:e.target.value}))} placeholder="EXT_SITE_PAGE_0" />
          }
        </div>
        <div className={styles.formRow}>
          <span className={styles.formLabel}>메뉴명 <span className={styles.req}>*</span></span>
          <input className={styles.formInput} value={form.menuName} onChange={e=>setForm(p=>({...p,menuName:e.target.value}))} />
        </div>
        <div className={styles.formRow}>
          <span className={styles.formLabel}>메뉴 설명</span>
          <textarea className={styles.formTextarea} value={form.menuDesc} onChange={e=>setForm(p=>({...p,menuDesc:e.target.value}))} rows={2} />
        </div>
        <div className={styles.formRow}>
          <span className={styles.formLabel}>상위 메뉴 <span className={styles.req}>*</span></span>
          <select className={styles.formSelect} value={form.parentMenu} onChange={e=>setForm(p=>({...p,parentMenu:e.target.value}))}>
            {PARENT_MENUS.map(m=><option key={m}>{m}</option>)}
          </select>
        </div>
        <div className={styles.formRow}>
          <span className={styles.formLabel}>메뉴 Path</span>
          <input className={styles.formInput} value={form.path} onChange={e=>setForm(p=>({...p,path:e.target.value}))} placeholder="/ext/page" />
        </div>
        <div className={styles.formRow}>
          <span className={styles.formLabel}>외부 사이트 여부</span>
          <label className={styles.toggle}>
            <input type="checkbox" checked={form.isExternal} onChange={e=>setForm(p=>({...p,isExternal:e.target.checked}))} />
            <span className={styles.toggleSlider}/>
          </label>
          <span className={styles.toggleLabel}>{form.isExternal ? '외부 사이트' : '내부'}</span>
        </div>
        {form.isExternal && (
          <div className={styles.formRow}>
            <span className={styles.formLabel}>외부 사이트 URL</span>
            <input className={styles.formInput} value={form.externalUrl} onChange={e=>setForm(p=>({...p,externalUrl:e.target.value}))} placeholder="https://..." />
          </div>
        )}
        <div className={styles.formRow}>
          <span className={styles.formLabel}>정렬순서</span>
          <input className={styles.formInput} type="number" value={form.sortOrder} onChange={e=>setForm(p=>({...p,sortOrder:e.target.value}))} />
        </div>
      </>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>외부 사이트 관리</b></div>
            <div className={styles.cardTitle}>외부 사이트 관리</div>
          </div>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={openAdd}>
            <i className="fa-solid fa-plus"/>외부 사이트 추가
          </button>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.resultInfo}>총 <strong>{sites.length}</strong>건</div>
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>메뉴코드</th>
                  <th>메뉴명</th>
                  <th>상위 메뉴</th>
                  <th>메뉴 Path</th>
                  <th>외부 사이트</th>
                  <th>외부 사이트 URL</th>
                  <th>정렬순서</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sites.length === 0 && (
                  <tr><td colSpan={8} style={{textAlign:'center',color:'#999',padding:'24px'}}>데이터가 없습니다.</td></tr>
                )}
                {sites.map(s => (
                  <tr key={s.id}>
                    <td><b>{s.menuCode}</b></td>
                    <td>{s.menuName}</td>
                    <td><code style={{fontSize:11}}>{s.parentMenu}</code></td>
                    <td style={{fontSize:11}}>{s.path}</td>
                    <td>
                      {s.isExternal
                        ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>외부</span>
                        : <span className={`${styles.tag} ${styles.tagGray}`}><span className={styles.dot}/>내부</span>
                      }
                    </td>
                    <td style={{fontSize:11,maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                      {s.externalUrl
                        ? <a href={s.externalUrl} target="_blank" rel="noreferrer" style={{color:'#2563eb',textDecoration:'none'}}>{s.externalUrl}</a>
                        : '-'
                      }
                    </td>
                    <td>{s.sortOrder}</td>
                    <td>
                      <div className={styles.btnGroup}>
                        <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>openEdit(s)}>수정</button>
                        <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleDelete(s.id)}>삭제</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {addModal && (
        <div className={styles.modalOverlay} onClick={()=>setAddModal(false)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-globe"/>외부 사이트 추가</div>
            <ModalForm isEdit={false} />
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
            <div className={styles.modalTitle}><i className="fa-solid fa-pen"/>외부 사이트 수정</div>
            <ModalForm isEdit={true} />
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
