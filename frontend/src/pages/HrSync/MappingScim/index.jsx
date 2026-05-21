import { useState } from 'react'
import styles from './MappingScim.module.css'

const HR_SYSTEMS = [
  { id:'HR-01', name:'SAP HR', type:'DBMS', desc:'SAP 인사 시스템 (DBMS)', status:'connected' },
  { id:'HR-02', name:'AD 동기화', type:'MS-AD', desc:'Active Directory 동기화', status:'connected' },
  { id:'HR-03', name:'SCIM HR', type:'SCIM', desc:'SCIM 방식 HR', status:'disconnected' },
]

const IM_ATTRS = ['userId','userName','deptCode','deptName','titleCode','email','mobile','status','empNo','displayName']

const SCHEMAS_MAP = {
  'HR-03': [
    { id:'urn:ietf:params:scim:schemas:core:2.0:User', name:'User' },
    { id:'urn:ietf:params:scim:schemas:extension:enterprise:2.0:User', name:'EnterpriseUser' },
  ]
}

const SRC_ATTRS_MAP = {
  'HR-03': {
    'urn:ietf:params:scim:schemas:core:2.0:User': ['id','userName','displayName','emails','phoneNumbers','name'],
  }
}

const INIT_MAPPINGS = {
  'HR-03': {
    'urn:ietf:params:scim:schemas:core:2.0:User': [
      { id:1, isPk:true, srcAttr:'id', imAttr:'userId', multiValue:false, converter:null, checked:false },
      { id:2, isPk:false, srcAttr:'userName', imAttr:'userName', multiValue:false, converter:null, checked:false },
      { id:3, isPk:false, srcAttr:'displayName', imAttr:'displayName', multiValue:false, converter:null, checked:false },
      { id:4, isPk:false, srcAttr:'emails', imAttr:'email', multiValue:true, converter:null, checked:false },
    ]
  }
}

let nextId = 200

export default function MappingScim() {
  const [selectedSys, setSelectedSys] = useState('HR-03')
  const [selectedSchema, setSelectedSchema] = useState('urn:ietf:params:scim:schemas:core:2.0:User')
  const [mappings, setMappings] = useState(INIT_MAPPINGS)
  const [converterModal, setConverterModal] = useState(null)
  const [converterType, setConverterType] = useState('FORMAT')
  const [converterParam, setConverterParam] = useState('')
  const [multiModal, setMultiModal] = useState(null) // rowId

  const schemas = SCHEMAS_MAP[selectedSys] || []
  const srcAttrs = SRC_ATTRS_MAP[selectedSys]?.[selectedSchema] || []
  const rows = mappings[selectedSys]?.[selectedSchema] || []

  function setRows(fn) {
    setMappings(prev => {
      const sysData = prev[selectedSys] || {}
      const srcData = sysData[selectedSchema] || []
      return {
        ...prev,
        [selectedSys]: {
          ...sysData,
          [selectedSchema]: typeof fn === 'function' ? fn(srcData) : fn
        }
      }
    })
  }

  function addRow() {
    setRows(prev => [...prev, { id: nextId++, isPk:false, srcAttr:'', imAttr:'', multiValue:false, converter:null, checked:false }])
  }

  function updateRow(id, key, val) {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [key]: val } : r))
  }

  function openConverter(rowId) {
    const row = rows.find(r => r.id === rowId)
    setConverterType(row?.converter || 'FORMAT')
    setConverterParam('')
    setConverterModal({ rowId })
  }

  function saveConverter() {
    updateRow(converterModal.rowId, 'converter', converterType)
    setConverterModal(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>HR 동기화 <b>›</b> 속성 매핑 — SCIM</div>
            <div className={styles.cardTitle}>속성 매핑 — SCIM</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>HR 시스템 선택</span>
          {HR_SYSTEMS.map(s => (
            <div key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => { setSelectedSys(s.id); setSelectedSchema('') }}
            >
              <span className={`${styles.statusDot} ${s.status === 'connected' ? styles.dotGreen : styles.dotGray}`} />
              {s.name}
              <span className={styles.sysTypeBadge}>{s.type}</span>
            </div>
          ))}
        </div>

        <div className={styles.cardBody}>
          <div className={styles.selectRow}>
            <span className={styles.sLabel}>스키마 선택</span>
            <select className={styles.sSelect} value={selectedSchema} onChange={e => setSelectedSchema(e.target.value)}>
              <option value="">-- 선택 --</option>
              {schemas.map(sc => <option key={sc.id} value={sc.id}>{sc.name} ({sc.id})</option>)}
            </select>
          </div>

          {selectedSchema && (
            <>
              <div className={styles.toolbar}>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={addRow}>
                  <i className="fa-solid fa-plus" /> 매핑 추가
                </button>
                <button className={`${styles.btn} ${styles.btnDanger}`} onClick={() => setRows(prev => prev.filter(r => !r.checked))}>
                  <i className="fa-solid fa-trash" /> 선택 삭제
                </button>
                <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => { if (window.confirm('초기화하시겠습니까?')) setRows([]) }}>
                  <i className="fa-solid fa-rotate-left" /> 초기화
                </button>
                <button className={`${styles.btn} ${styles.btnGreen}`} onClick={() => alert('매핑이 저장되었습니다.')}>
                  <i className="fa-solid fa-floppy-disk" /> 저장
                </button>
              </div>

              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th style={{ width:36 }}><input type="checkbox" onChange={e => setRows(prev => prev.map(r => ({ ...r, checked: e.target.checked })))} /></th>
                      <th>PK</th>
                      <th>SCIM 속성 ID</th>
                      <th>IM 속성 ID</th>
                      <th>다중값</th>
                      <th>컨버터</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0
                      ? <tr><td colSpan={7} className={styles.tblEmpty}>매핑 없음. [매핑 추가]를 눌러 추가하세요.</td></tr>
                      : rows.map(row => (
                        <tr key={row.id}>
                          <td><input type="checkbox" checked={row.checked} onChange={e => updateRow(row.id, 'checked', e.target.checked)} /></td>
                          <td>
                            <label className={styles.toggle}>
                              <input type="checkbox" checked={row.isPk} onChange={e => updateRow(row.id, 'isPk', e.target.checked)} />
                              <span className={styles.toggleSlider} />
                            </label>
                          </td>
                          <td>
                            <select className={styles.tblSelect} value={row.srcAttr} onChange={e => updateRow(row.id, 'srcAttr', e.target.value)}>
                              <option value="">-- 선택 --</option>
                              {srcAttrs.map(a => <option key={a}>{a}</option>)}
                            </select>
                          </td>
                          <td>
                            <select className={styles.tblSelect} value={row.imAttr} onChange={e => updateRow(row.id, 'imAttr', e.target.value)}>
                              <option value="">-- 선택 --</option>
                              {IM_ATTRS.map(a => <option key={a}>{a}</option>)}
                            </select>
                          </td>
                          <td>
                            {row.multiValue
                              ? <span className={`${styles.tag} ${styles.tagOrange}`}>다중값</span>
                              : <span className={`${styles.tag} ${styles.tagGray}`}>단일값</span>
                            }
                          </td>
                          <td>
                            {row.converter
                              ? <span className={styles.converterIcon}><i className="fa-solid fa-code-merge" />{row.converter}</span>
                              : <span style={{ color:'#b0b0b0', fontSize:11 }}>없음</span>
                            }
                          </td>
                          <td style={{ display:'flex', gap:4 }}>
                            <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => openConverter(row.id)}>
                              <i className="fa-solid fa-sliders" /> 컨버터
                            </button>
                            {row.multiValue && (
                              <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => setMultiModal(row.id)}>
                                <i className="fa-solid fa-list" /> 다중값
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}
          {!selectedSchema && <div style={{ textAlign:'center', color:'#b0b0b0', fontSize:13, padding:'40px 0' }}>스키마를 선택하세요.</div>}
        </div>
      </div>

      {/* Converter modal */}
      {converterModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-sliders" /> 컨버터 설정</div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>컨버터 유형</span>
              <select className={styles.modalSelect} value={converterType} onChange={e => setConverterType(e.target.value)}>
                {['FORMAT','CONCAT','CONDITION','POLICYPASSWORD'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>파라미터</span>
              <input className={styles.modalInput} value={converterParam} onChange={e => setConverterParam(e.target.value)} placeholder="파라미터 입력" />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveConverter}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setConverterModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-value modal */}
      {multiModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-list" /> 다중값 매핑 설정</div>
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr><th>순서</th><th>소스 하위 속성</th><th>IM 속성</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1</td>
                    <td><select className={styles.tblSelect}><option>value</option><option>type</option><option>primary</option></select></td>
                    <td><select className={styles.tblSelect}><option>email</option>{IM_ATTRS.map(a => <option key={a}>{a}</option>)}</select></td>
                  </tr>
                  <tr>
                    <td>2</td>
                    <td><select className={styles.tblSelect}><option>type</option><option>value</option><option>primary</option></select></td>
                    <td><select className={styles.tblSelect}><option>—</option>{IM_ATTRS.map(a => <option key={a}>{a}</option>)}</select></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => { alert('저장되었습니다.'); setMultiModal(null) }}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setMultiModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
