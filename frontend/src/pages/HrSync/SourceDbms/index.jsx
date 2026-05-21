import { useState } from 'react'
import styles from './SourceDbms.module.css'

const HR_SYSTEMS = [
  { id:'HR-01', name:'SAP HR', type:'DBMS', desc:'SAP 인사 시스템 (DBMS)', status:'connected' },
  { id:'HR-02', name:'AD 동기화', type:'MS-AD', desc:'Active Directory 동기화', status:'connected' },
  { id:'HR-03', name:'SCIM HR', type:'SCIM', desc:'SCIM 방식 HR', status:'disconnected' },
]

const DBMS_SOURCES = {
  'HR-01': {
    sources: [
      { id:'SRC-USR', name:'사용자 원장', tableName:'TB_HR_USER', entityCount:18 },
      { id:'SRC-ORG', name:'조직 원장', tableName:'TB_HR_ORG', entityCount:10 },
    ],
    entities: {
      'SRC-USR': [
        { attrId:'EMP_NO', attrName:'사원번호', dataType:'VARCHAR', length:20, isPk:true, isUsed:true },
        { attrId:'EMP_NM', attrName:'사원명', dataType:'VARCHAR', length:100, isPk:false, isUsed:true },
        { attrId:'DEPT_CD', attrName:'부서코드', dataType:'VARCHAR', length:20, isPk:false, isUsed:true },
        { attrId:'DEPT_NM', attrName:'부서명', dataType:'VARCHAR', length:100, isPk:false, isUsed:true },
        { attrId:'TITLE_CD', attrName:'직책코드', dataType:'VARCHAR', length:20, isPk:false, isUsed:true },
        { attrId:'EMAIL', attrName:'이메일', dataType:'VARCHAR', length:200, isPk:false, isUsed:true },
        { attrId:'MOBILE', attrName:'휴대폰', dataType:'VARCHAR', length:20, isPk:false, isUsed:false },
        { attrId:'STATUS', attrName:'재직상태', dataType:'CHAR', length:1, isPk:false, isUsed:true },
      ],
      'SRC-ORG': [
        { attrId:'DEPT_CD', attrName:'부서코드', dataType:'VARCHAR', length:20, isPk:true, isUsed:true },
        { attrId:'DEPT_NM', attrName:'부서명', dataType:'VARCHAR', length:100, isPk:false, isUsed:true },
        { attrId:'PARENT_CD', attrName:'상위부서코드', dataType:'VARCHAR', length:20, isPk:false, isUsed:true },
      ],
    }
  }
}

const FULL_ATTRS = [
  { attrId:'ALL_COL1', attrName:'컬럼1', dataType:'VARCHAR', length:50, isPk:false, isUsed:false },
  { attrId:'ALL_COL2', attrName:'컬럼2', dataType:'NUMBER', length:10, isPk:false, isUsed:false },
  { attrId:'ALL_COL3', attrName:'컬럼3', dataType:'DATE', length:0, isPk:false, isUsed:false },
]

export default function SourceDbms() {
  const [selectedSys, setSelectedSys] = useState('HR-01')
  const [selectedSrc, setSelectedSrc] = useState('SRC-USR')
  const [tableNameMap, setTableNameMap] = useState({ 'SRC-USR':'TB_HR_USER', 'SRC-ORG':'TB_HR_ORG' })
  const [entities, setEntities] = useState(DBMS_SOURCES)
  const [showFullModal, setShowFullModal] = useState(false)
  const [editModal, setEditModal] = useState(null) // { attr }

  const sysData = DBMS_SOURCES[selectedSys]
  const sources = sysData?.sources || []
  const curEntities = sysData?.entities[selectedSrc] || []

  function handleSaveTable() {
    alert(`원장 테이블명이 저장되었습니다: ${tableNameMap[selectedSrc]}`)
  }

  function handleEditSave() {
    if (!editModal) return
    alert(`속성 ${editModal.attrId} 수정이 저장되었습니다.`)
    setEditModal(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>HR 동기화 <b>›</b> 소스 속성 설정 — DBMS</div>
            <div className={styles.cardTitle}>소스 속성 설정 — DBMS</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>HR 시스템 선택</span>
          {HR_SYSTEMS.map(s => (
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

        <div className={styles.splitArea}>
          {/* left */}
          <div className={styles.sourcePanel}>
            <div className={styles.sourcePanelHead}>
              <span>원장 목록</span>
              <span className={styles.tag} style={{ background:'#f5f5f5', color:'#606080', padding:'1px 7px', borderRadius:20, fontSize:11 }}>{sources.length}</span>
            </div>
            <div className={styles.sourcePanelBody}>
              {sources.length === 0
                ? <div className={styles.empty}>원장 없음</div>
                : sources.map(src => (
                  <div key={src.id}
                    className={`${styles.sourceItem} ${selectedSrc === src.id ? styles.sourceItemSelected : ''}`}
                    onClick={() => setSelectedSrc(src.id)}
                  >
                    <span className={styles.sourceItemName}>{src.name}</span>
                    <span className={styles.sourceItemMeta}>{src.tableName} · {src.entityCount}개 속성</span>
                  </div>
                ))
              }
            </div>
          </div>

          {/* right */}
          {!selectedSrc
            ? <div className={styles.noSystem}>원장을 선택하세요.</div>
            : (
              <div className={styles.rightPanel}>
                <div className={styles.rightTop}>
                  <span className={styles.inlineLabel}>원장 ID</span>
                  <input className={styles.inlineInputRo} value={selectedSrc} readOnly style={{ width:100 }} />
                  <span className={styles.inlineLabel}>원장명</span>
                  <input className={styles.inlineInputRo} value={sources.find(s => s.id === selectedSrc)?.name || ''} readOnly style={{ width:120 }} />
                  <span className={styles.inlineLabel}>원장 테이블명</span>
                  <input className={styles.inlineInput} value={tableNameMap[selectedSrc] || ''} onChange={e => setTableNameMap(p => ({ ...p, [selectedSrc]: e.target.value }))} style={{ width:150 }} />
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSaveTable}>
                    <i className="fa-solid fa-floppy-disk" /> 저장
                  </button>
                </div>

                <div className={styles.rightBody}>
                  <div className={styles.btnGroup}>
                    <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowFullModal(true)}>
                      <i className="fa-solid fa-table-list" /> 전체 엔티티 목록 조회
                    </button>
                  </div>

                  <div className={styles.tblWrap}>
                    <table className={styles.tbl}>
                      <thead>
                        <tr>
                          <th>속성 ID</th>
                          <th>속성명</th>
                          <th>데이터 타입</th>
                          <th>길이</th>
                          <th>PK 여부</th>
                          <th>사용 여부</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {curEntities.length === 0
                          ? <tr><td colSpan={7} className={styles.tblEmpty}>데이터 없음</td></tr>
                          : curEntities.map(attr => (
                            <tr key={attr.attrId}>
                              <td style={{ fontFamily:'monospace', fontSize:11 }}>{attr.attrId}</td>
                              <td>{attr.attrName}</td>
                              <td><span className={`${styles.tag} ${styles.tagBlue}`}>{attr.dataType}</span></td>
                              <td>{attr.length || '-'}</td>
                              <td>{attr.isPk ? <span className={`${styles.tag} ${styles.tagOrange}`}>PK</span> : <span className={`${styles.tag} ${styles.tagGray}`}>—</span>}</td>
                              <td>{attr.isUsed ? <span className={`${styles.tag} ${styles.tagGreen}`}>사용</span> : <span className={`${styles.tag} ${styles.tagGray}`}>미사용</span>}</td>
                              <td>
                                <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => setEditModal({ ...attr })}>
                                  <i className="fa-solid fa-pen" /> 수정
                                </button>
                              </td>
                            </tr>
                          ))
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )
          }
        </div>
      </div>

      {/* Full entity modal */}
      {showFullModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-table-list" /> 전체 엔티티 목록 조회</div>
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr>
                    <th style={{ width:36 }}><input type="checkbox" /></th>
                    <th>속성 ID</th>
                    <th>속성명</th>
                    <th>데이터 타입</th>
                    <th>길이</th>
                  </tr>
                </thead>
                <tbody>
                  {FULL_ATTRS.map(a => (
                    <tr key={a.attrId}>
                      <td><input type="checkbox" /></td>
                      <td style={{ fontFamily:'monospace', fontSize:11 }}>{a.attrId}</td>
                      <td>{a.attrName}</td>
                      <td>{a.dataType}</td>
                      <td>{a.length || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => { alert('선택 속성이 저장되었습니다.'); setShowFullModal(false) }}>
                <i className="fa-solid fa-check" /> 수정
              </button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowFullModal(false)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit attr modal */}
      {editModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox} style={{ minWidth:440 }}>
            <div className={styles.modalTitle}><i className="fa-solid fa-pen" /> 속성 수정</div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>속성 ID</span>
              <input className={styles.modalInputRo} value={editModal.attrId} readOnly />
            </div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>속성명</span>
              <input className={styles.modalInput} value={editModal.attrName} onChange={e => setEditModal(p => ({ ...p, attrName: e.target.value }))} />
            </div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>데이터 타입</span>
              <select className={styles.modalSelect} value={editModal.dataType} onChange={e => setEditModal(p => ({ ...p, dataType: e.target.value }))}>
                {['VARCHAR','CHAR','NUMBER','DATE','CLOB'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>길이</span>
              <input className={styles.modalInput} type="number" value={editModal.length} onChange={e => setEditModal(p => ({ ...p, length: Number(e.target.value) }))} />
            </div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>PK 여부</span>
              <label className={styles.toggle}>
                <input type="checkbox" checked={editModal.isPk} onChange={e => setEditModal(p => ({ ...p, isPk: e.target.checked }))} />
                <span className={styles.toggleSlider} />
              </label>
            </div>
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>사용 여부</span>
              <label className={styles.toggle}>
                <input type="checkbox" checked={editModal.isUsed} onChange={e => setEditModal(p => ({ ...p, isUsed: e.target.checked }))} />
                <span className={styles.toggleSlider} />
              </label>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleEditSave}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setEditModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
