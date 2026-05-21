import { useState } from 'react'
import styles from './MappingDbms.module.css'

const PROV_SYSTEMS = [
  { id:'PROV-01', name:'ERP 시스템', type:'DBMS', desc:'ERP 계정 프로비저닝', status:'connected' },
  { id:'PROV-02', name:'HR 포털', type:'SCIM', desc:'HR 포털 계정 프로비저닝', status:'connected' },
  { id:'PROV-03', name:'MES 시스템', type:'DBMS', desc:'MES 계정 프로비저닝', status:'disconnected' },
]

const IM_ATTRS = ['userId','userName','deptCode','deptName','email','status','empNo','titleCode']

const TARGET_ATTRS_MAP = {
  'PROV-01': {
    'SYNC-USR': ['USER_ID','USER_NM','DEPT_CD','EMAIL','STATUS','PWD_HASH','LAST_UPD'],
    'SYNC-ORG': ['DEPT_CD','DEPT_NM','PARENT_DEPT_CD','USE_YN'],
  },
  'PROV-03': {
    'MES-USR': ['USR_ID','USR_NM','USR_STAT','WORK_DEPT'],
  }
}

const SOURCE_LIST = {
  'PROV-01': [
    { id:'SYNC-USR', name:'사용자 동기화' },
    { id:'SYNC-ORG', name:'조직 동기화' },
  ],
  'PROV-03': [
    { id:'MES-USR', name:'MES 계정' },
  ]
}

const INIT_MAPPINGS = {
  'PROV-01': {
    'SYNC-USR': [
      { id:1, isPk:true, imAttr:'userId', targetAttr:'USER_ID', converter:null, checked:false },
      { id:2, isPk:false, imAttr:'userName', targetAttr:'USER_NM', converter:null, checked:false },
      { id:3, isPk:false, imAttr:'deptCode', targetAttr:'DEPT_CD', converter:null, checked:false },
      { id:4, isPk:false, imAttr:'email', targetAttr:'EMAIL', converter:null, checked:false },
      { id:5, isPk:false, imAttr:'status', targetAttr:'STATUS', converter:'CONDITION', checked:false },
    ]
  }
}

let nextId = 100

export default function ProvMappingDbms() {
  const [selectedSys, setSelectedSys] = useState('PROV-01')
  const [selectedSrc, setSelectedSrc] = useState('SYNC-USR')
  const [mappings, setMappings] = useState(INIT_MAPPINGS)
  const [converterModal, setConverterModal] = useState(null)
  const [converterType, setConverterType] = useState('FORMAT')
  const [converterParam, setConverterParam] = useState('')

  const sources = SOURCE_LIST[selectedSys] || []
  const targetAttrs = TARGET_ATTRS_MAP[selectedSys]?.[selectedSrc] || []
  const rows = mappings[selectedSys]?.[selectedSrc] || []

  function setRows(fn) {
    setMappings(prev => {
      const sysData = prev[selectedSys] || {}
      const srcData = sysData[selectedSrc] || []
      return {
        ...prev,
        [selectedSys]: {
          ...sysData,
          [selectedSrc]: typeof fn === 'function' ? fn(srcData) : fn
        }
      }
    })
  }

  function addRow() {
    setRows(prev => [...prev, { id: nextId++, isPk:false, imAttr:'', targetAttr:'', converter:null, checked:false }])
  }

  function deleteSelected() {
    setRows(prev => prev.filter(r => !r.checked))
  }

  function resetMappings() {
    if (window.confirm('매핑을 초기화하시겠습니까?')) setRows([])
  }

  function saveAll() {
    alert('매핑이 저장되었습니다.')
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
    if (!converterModal) return
    updateRow(converterModal.rowId, 'converter', converterType)
    setConverterModal(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>프로비저닝 <b>›</b> 속성 매핑 — DBMS</div>
            <div className={styles.cardTitle}>속성 매핑 — DBMS</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>대상 시스템 선택</span>
          {PROV_SYSTEMS.map(s => (
            <div key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => { setSelectedSys(s.id); setSelectedSrc('') }}
            >
              <span className={`${styles.statusDot} ${s.status === 'connected' ? styles.dotGreen : styles.dotGray}`} />
              {s.name}
              <span className={styles.sysTypeBadge}>{s.type}</span>
            </div>
          ))}
        </div>

        <div className={styles.cardBody}>
          <div className={styles.selectRow}>
            <span className={styles.sLabel}>동기화 선택</span>
            <select className={styles.sSelect} value={selectedSrc} onChange={e => setSelectedSrc(e.target.value)}>
              <option value="">-- 선택 --</option>
              {sources.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          {selectedSrc && (
            <>
              <div className={styles.toolbar}>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={addRow}>
                  <i className="fa-solid fa-plus" /> 매핑 추가
                </button>
                <button className={`${styles.btn} ${styles.btnDanger}`} onClick={deleteSelected}>
                  <i className="fa-solid fa-trash" /> 선택 삭제
                </button>
                <button className={`${styles.btn} ${styles.btnOutline}`} onClick={resetMappings}>
                  <i className="fa-solid fa-rotate-left" /> 초기화
                </button>
                <button className={`${styles.btn} ${styles.btnGreen}`} onClick={saveAll}>
                  <i className="fa-solid fa-floppy-disk" /> 저장
                </button>
              </div>

              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th style={{ width:36 }}><input type="checkbox" onChange={e => setRows(prev => prev.map(r => ({ ...r, checked: e.target.checked })))} /></th>
                      <th>PK</th>
                      <th>IM 속성 ID</th>
                      <th>대상 속성 ID</th>
                      <th>컨버터</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0
                      ? <tr><td colSpan={6} className={styles.tblEmpty}>매핑 없음. [매핑 추가]를 눌러 추가하세요.</td></tr>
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
                            <select className={styles.tblSelect} value={row.imAttr} onChange={e => updateRow(row.id, 'imAttr', e.target.value)}>
                              <option value="">-- 선택 --</option>
                              {IM_ATTRS.map(a => <option key={a}>{a}</option>)}
                            </select>
                          </td>
                          <td>
                            <select className={styles.tblSelect} value={row.targetAttr} onChange={e => updateRow(row.id, 'targetAttr', e.target.value)}>
                              <option value="">-- 선택 --</option>
                              {targetAttrs.map(a => <option key={a}>{a}</option>)}
                            </select>
                          </td>
                          <td>
                            {row.converter
                              ? <span className={styles.converterIcon}><i className="fa-solid fa-code-merge" />{row.converter}</span>
                              : <span style={{ color:'#b0b0b0', fontSize:11 }}>없음</span>
                            }
                          </td>
                          <td>
                            <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => openConverter(row.id)}>
                              <i className="fa-solid fa-sliders" /> 컨버터
                            </button>
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}
          {!selectedSrc && <div style={{ textAlign:'center', color:'#b0b0b0', fontSize:13, padding:'40px 0' }}>동기화를 선택하세요.</div>}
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
            {converterType === 'FORMAT' && (
              <div className={styles.modalFormRow}>
                <span className={styles.modalLabel}>포맷 패턴</span>
                <input className={styles.modalInput} value={converterParam} onChange={e => setConverterParam(e.target.value)} placeholder="예: {0}@example.com" />
              </div>
            )}
            {converterType === 'CONCAT' && (
              <div className={styles.modalFormRow}>
                <span className={styles.modalLabel}>연결 문자</span>
                <input className={styles.modalInput} value={converterParam} onChange={e => setConverterParam(e.target.value)} placeholder="예: -" />
              </div>
            )}
            {converterType === 'CONDITION' && (
              <div className={styles.modalFormRow}>
                <span className={styles.modalLabel}>조건 식</span>
                <input className={styles.modalInput} value={converterParam} onChange={e => setConverterParam(e.target.value)} placeholder="예: if(1,'재직','퇴직')" />
              </div>
            )}
            {converterType === 'POLICYPASSWORD' && (
              <div className={styles.modalFormRow}>
                <span className={styles.modalLabel}>정책 ID</span>
                <input className={styles.modalInput} value={converterParam} onChange={e => setConverterParam(e.target.value)} placeholder="예: PWD-POL-01" />
              </div>
            )}
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveConverter}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setConverterModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
