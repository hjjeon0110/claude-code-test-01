import { useState } from 'react'
import styles from './Converter.module.css'

const INIT_CONVERTERS = [
  { id:'FORMAT',         name:'포맷 변환',     className:'com.example.converter.FormatConverter',         example:'{"format": "yyyy-MM-dd"}',                                       desc:'날짜/문자 포맷 변환 컨버터',               createdAt:'2023-01-01' },
  { id:'CONCAT',         name:'값 연결',        className:'com.example.converter.ConcatConverter',         example:'{"separator": "-", "fields": ["FIRST_NM","LAST_NM"]}',          desc:'여러 속성 값을 연결하는 컨버터',             createdAt:'2023-01-01' },
  { id:'CONDITION',      name:'조건부 변환',    className:'com.example.converter.ConditionConverter',      example:'{"condition": "Y", "trueVal": "active", "falseVal": "inactive"}', desc:'조건에 따라 다른 값으로 변환',              createdAt:'2023-02-15' },
  { id:'POLICYPASSWORD', name:'정책 비밀번호',  className:'com.example.converter.PolicyPasswordConverter', example:'{}',                                                             desc:'비밀번호 정책 적용 컨버터',                createdAt:'2023-03-01' },
  { id:'UPPERCASE',      name:'대문자 변환',    className:'com.example.converter.UpperCaseConverter',      example:'{}',                                                             desc:'문자열을 대문자로 변환',                   createdAt:'2024-01-10' },
  { id:'SPLIT',          name:'문자열 분리',    className:'com.example.converter.SplitConverter',          example:'{"delimiter": "@", "index": 0}',                                desc:'구분자로 분리 후 특정 인덱스 반환',          createdAt:'2024-06-01' },
]

const emptyForm = { id:'', name:'', className:'', example:'', desc:'' }

export default function SystemConverter() {
  const [converters, setConverters] = useState(INIT_CONVERTERS)
  const [addModal, setAddModal] = useState(false)
  const [form, setForm] = useState(emptyForm)

  function openAdd() {
    setForm(emptyForm)
    setAddModal(true)
  }

  function submitAdd() {
    const { id, name, className } = form
    if (!id || !name || !className) { alert('필수 항목을 입력해주세요.'); return }
    if (converters.find(c => c.id === id)) { alert('이미 존재하는 컨버터 ID입니다.'); return }
    setConverters(prev => [...prev, { ...form, createdAt:'2026-05-21' }])
    setAddModal(false)
    alert('등록되었습니다.')
  }

  function handleDelete(id) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setConverters(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>컨버터 관리</b></div>
            <div className={styles.cardTitle}>컨버터 관리</div>
          </div>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={openAdd}>
            <i className="fa-solid fa-plus"/>신규 등록
          </button>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.resultInfo}>총 <strong>{converters.length}</strong>건</div>
          <div className={styles.tblWrap}>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>컨버터 ID</th>
                  <th>이름</th>
                  <th>Class Name</th>
                  <th>설정 예시</th>
                  <th>상세설명</th>
                  <th>등록일</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {converters.length === 0 && (
                  <tr><td colSpan={7} style={{textAlign:'center',color:'#999',padding:'24px'}}>데이터가 없습니다.</td></tr>
                )}
                {converters.map(c => (
                  <tr key={c.id}>
                    <td><b>{c.id}</b></td>
                    <td>{c.name}</td>
                    <td style={{fontFamily:'Courier New,monospace',fontSize:11}}>{c.className}</td>
                    <td><code style={{fontSize:11,background:'#f8f8f8',padding:'2px 5px',borderRadius:4}}>{c.example}</code></td>
                    <td>{c.desc}</td>
                    <td>{c.createdAt}</td>
                    <td>
                      <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={()=>handleDelete(c.id)}>삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {addModal && (
        <div className={styles.modalOverlay} onClick={()=>setAddModal(false)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-code"/>컨버터 신규 등록</div>
            {[
              { label:'컨버터 ID', key:'id', req:true, type:'input', ph:'FORMAT' },
              { label:'이름',     key:'name', req:true, type:'input', ph:'포맷 변환' },
              { label:'Class Name', key:'className', req:true, type:'input', ph:'com.example.converter.MyConverter' },
            ].map(({label,key,req,ph}) => (
              <div className={styles.formRow} key={key}>
                <span className={styles.formLabel}>{label} {req && <span className={styles.req}>*</span>}</span>
                <input className={styles.formInput} value={form[key]} onChange={e=>setForm(p=>({...p,[key]:e.target.value}))} placeholder={ph} style={{alignSelf:'center'}} />
              </div>
            ))}
            <div className={styles.formRow}>
              <span className={styles.formLabel}>설정 예시</span>
              <textarea className={styles.formTextarea} value={form.example} onChange={e=>setForm(p=>({...p,example:e.target.value}))} placeholder='{"key": "value"}' rows={3} />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>상세설명</span>
              <textarea className={styles.formTextarea} value={form.desc} onChange={e=>setForm(p=>({...p,desc:e.target.value}))} rows={2} style={{fontFamily:'inherit'}} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setAddModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={submitAdd}>등록</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
