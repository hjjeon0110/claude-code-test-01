import { useState } from 'react'
import styles from './SyncScim.module.css'

const PROV_SYSTEMS = [
  { id:'PROV-01', name:'ERP 시스템', type:'DBMS', desc:'ERP 계정 프로비저닝', status:'connected' },
  { id:'PROV-02', name:'HR 포털', type:'SCIM', desc:'HR 포털 계정 프로비저닝', status:'connected' },
  { id:'PROV-03', name:'MES 시스템', type:'DBMS', desc:'MES 계정 프로비저닝', status:'disconnected' },
]

const SCIM_SYNC = {
  'PROV-02': {
    sources: [
      { id:'SCIM-USR', name:'SCIM 사용자 동기화', desc:'User 프로비저닝', entityCount:10 },
    ],
    schemas: [
      { schemaId:'urn:ietf:params:scim:schemas:core:2.0:User', name:'User', desc:'기본 사용자', isUsed:true },
      { schemaId:'urn:ietf:params:scim:schemas:extension:enterprise:2.0:User', name:'EnterpriseUser', desc:'엔터프라이즈 확장', isUsed:true },
    ],
    entities: {
      'urn:ietf:params:scim:schemas:core:2.0:User': [
        { attrId:'id', attrName:'사용자 ID', dataType:'string', multiValue:false, subCount:0, isUsed:true },
        { attrId:'userName', attrName:'로그인 ID', dataType:'string', multiValue:false, subCount:0, isUsed:true },
        { attrId:'displayName', attrName:'표시 이름', dataType:'string', multiValue:false, subCount:0, isUsed:true },
        { attrId:'active', attrName:'활성 여부', dataType:'boolean', multiValue:false, subCount:0, isUsed:true },
        { attrId:'emails', attrName:'이메일 목록', dataType:'complex', multiValue:true, subCount:3, isUsed:true },
        { attrId:'name', attrName:'이름 정보', dataType:'complex', multiValue:false, subCount:4, isUsed:true },
        { attrId:'groups', attrName:'그룹', dataType:'complex', multiValue:true, subCount:2, isUsed:false },
      ],
      'urn:ietf:params:scim:schemas:extension:enterprise:2.0:User': [
        { attrId:'employeeNumber', attrName:'사원번호', dataType:'string', multiValue:false, subCount:0, isUsed:true },
        { attrId:'department', attrName:'부서', dataType:'string', multiValue:false, subCount:0, isUsed:true },
        { attrId:'organization', attrName:'조직', dataType:'string', multiValue:false, subCount:0, isUsed:false },
      ]
    }
  }
}

const SUB_ATTRS_DATA = {
  emails: [
    { subId:'value', subName:'이메일 주소', type:'string' },
    { subId:'type', subName:'유형', type:'string' },
    { subId:'primary', subName:'기본 여부', type:'boolean' },
  ],
  name: [
    { subId:'formatted', subName:'전체 이름', type:'string' },
    { subId:'familyName', subName:'성', type:'string' },
    { subId:'givenName', subName:'이름', type:'string' },
    { subId:'middleName', subName:'중간 이름', type:'string' },
  ],
  groups: [
    { subId:'value', subName:'그룹 ID', type:'string' },
    { subId:'display', subName:'그룹명', type:'string' },
  ]
}

let nextSubId = 1000

export default function ProvSyncScim() {
  const [selectedSys, setSelectedSys] = useState('PROV-02')
  const [selectedSrc, setSelectedSrc] = useState('SCIM-USR')
  const [selectedSchema, setSelectedSchema] = useState('urn:ietf:params:scim:schemas:core:2.0:User')
  const [showSchemaModal, setShowSchemaModal] = useState(false)
  const [showEntityModal, setShowEntityModal] = useState(false)
  const [subModal, setSubModal] = useState(null) // attrId
  const [subAttrs, setSubAttrs] = useState(SUB_ATTRS_DATA)

  const sysData = SCIM_SYNC[selectedSys]
  const sources = sysData?.sources || []
  const schemas = sysData?.schemas || []
  const curEntities = sysData?.entities[selectedSchema] || []
  const curSubList = subModal ? (subAttrs[subModal] || []) : []

  function addSubRow() {
    const newRow = { subId:`sub_${nextSubId++}`, subName:'', type:'string' }
    setSubAttrs(prev => ({ ...prev, [subModal]: [...(prev[subModal] || []), newRow] }))
  }

  function deleteSelectedSub() {
    setSubAttrs(prev => ({ ...prev, [subModal]: (prev[subModal] || []).filter(r => !r._checked) }))
  }

  function toggleSubCheck(idx) {
    setSubAttrs(prev => {
      const list = [...(prev[subModal] || [])]
      list[idx] = { ...list[idx], _checked: !list[idx]._checked }
      return { ...prev, [subModal]: list }
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>프로비저닝 <b>›</b> 동기화 속성 설정 — SCIM</div>
            <div className={styles.cardTitle}>동기화 속성 설정 — SCIM</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>대상 시스템 선택</span>
          {PROV_SYSTEMS.map(s => (
            <div key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => { setSelectedSys(s.id); setSelectedSrc(''); setSelectedSchema('') }}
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
              <span>동기화 목록</span>
              <span style={{ background:'#f5f5f5', color:'#606080', padding:'1px 7px', borderRadius:20, fontSize:11, fontWeight:600 }}>{sources.length}</span>
            </div>
            <div className={styles.sourcePanelBody}>
              {sources.length === 0
                ? <div style={{ padding:'24px 14px', textAlign:'center', fontSize:12, color:'#b0b0b0' }}>동기화 없음</div>
                : sources.map(src => (
                  <div key={src.id}
                    className={`${styles.sourceItem} ${selectedSrc === src.id ? styles.sourceItemSelected : ''}`}
                    onClick={() => setSelectedSrc(src.id)}
                  >
                    <span className={styles.sourceItemName}>{src.name}</span>
                    <span className={styles.sourceItemMeta}>{src.desc}</span>
                  </div>
                ))
              }
            </div>
          </div>

          {/* right */}
          {!selectedSrc || !sysData
            ? <div className={styles.noSystem}>동기화 항목을 선택하세요.</div>
            : (
              <div className={styles.rightArea}>
                {/* schema section */}
                <div className={styles.schemaSection}>
                  <div className={styles.sectionHeader}>
                    <span className={styles.sectionTitle}>스키마 목록</span>
                    <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => setShowSchemaModal(true)}>
                      <i className="fa-solid fa-table-list" /> 전체 스키마 목록 조회
                    </button>
                  </div>
                  <div className={styles.tblWrap}>
                    <table className={styles.tbl}>
                      <thead>
                        <tr>
                          <th>스키마 ID</th>
                          <th>스키마명</th>
                          <th>설명</th>
                          <th>사용 여부</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schemas.map(sc => (
                          <tr key={sc.schemaId}
                            className={selectedSchema === sc.schemaId ? styles.schemaSelected : ''}
                            style={{ cursor:'pointer' }}
                            onClick={() => setSelectedSchema(sc.schemaId)}
                          >
                            <td style={{ fontSize:10, fontFamily:'monospace', maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{sc.schemaId}</td>
                            <td style={{ fontWeight:600 }}>{sc.name}</td>
                            <td style={{ fontSize:11, color:'#787878' }}>{sc.desc}</td>
                            <td>{sc.isUsed ? <span className={`${styles.tag} ${styles.tagGreen}`}>사용</span> : <span className={`${styles.tag} ${styles.tagGray}`}>미사용</span>}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* entity section */}
                <div className={styles.entitySection}>
                  <div className={styles.sectionHeader}>
                    <span className={styles.sectionTitle}>엔티티 목록</span>
                    <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => setShowEntityModal(true)}>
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
                          <th>다중값</th>
                          <th>하위 속성 수</th>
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
                              <td>{attr.multiValue ? <span className={`${styles.tag} ${styles.tagOrange}`}>다중값</span> : <span className={`${styles.tag} ${styles.tagGray}`}>단일값</span>}</td>
                              <td>{attr.subCount > 0 ? <span className={`${styles.tag} ${styles.tagBlue}`}>{attr.subCount}</span> : '—'}</td>
                              <td>{attr.isUsed ? <span className={`${styles.tag} ${styles.tagGreen}`}>사용</span> : <span className={`${styles.tag} ${styles.tagGray}`}>미사용</span>}</td>
                              <td>
                                {attr.subCount > 0 && (
                                  <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => setSubModal(attr.attrId)}>
                                    <i className="fa-solid fa-list" /> 하위 속성
                                  </button>
                                )}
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

      {/* Schema modal */}
      {showSchemaModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-table-list" /> 전체 스키마 목록</div>
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr><th style={{ width:36 }}><input type="checkbox" /></th><th>스키마 ID</th><th>스키마명</th><th>설명</th></tr>
                </thead>
                <tbody>
                  {schemas.map(sc => (
                    <tr key={sc.schemaId}>
                      <td><input type="checkbox" defaultChecked={sc.isUsed} /></td>
                      <td style={{ fontSize:10, fontFamily:'monospace' }}>{sc.schemaId}</td>
                      <td>{sc.name}</td>
                      <td style={{ fontSize:11, color:'#787878' }}>{sc.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => { alert('저장되었습니다.'); setShowSchemaModal(false) }}>수정</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowSchemaModal(false)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* Entity modal */}
      {showEntityModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-table-list" /> 전체 엔티티 목록 조회</div>
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr><th style={{ width:36 }}><input type="checkbox" /></th><th>속성 ID</th><th>속성명</th><th>타입</th><th>다중값</th></tr>
                </thead>
                <tbody>
                  {curEntities.map(a => (
                    <tr key={a.attrId}>
                      <td><input type="checkbox" defaultChecked={a.isUsed} /></td>
                      <td style={{ fontFamily:'monospace', fontSize:11 }}>{a.attrId}</td>
                      <td>{a.attrName}</td>
                      <td>{a.dataType}</td>
                      <td>{a.multiValue ? 'Y' : 'N'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => { alert('저장되었습니다.'); setShowEntityModal(false) }}>수정</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowEntityModal(false)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-attr modal with add/delete */}
      {subModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox} style={{ minWidth:460 }}>
            <div className={styles.modalTitle}><i className="fa-solid fa-list" /> 하위 속성 수정 — {subModal}</div>
            <div className={styles.modalToolbar}>
              <button className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`} onClick={addSubRow}>
                <i className="fa-solid fa-plus" /> 추가
              </button>
              <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={deleteSelectedSub}>
                <i className="fa-solid fa-trash" /> 선택 삭제
              </button>
            </div>
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr>
                    <th style={{ width:36 }}><input type="checkbox" onChange={e => {
                      setSubAttrs(prev => ({ ...prev, [subModal]: (prev[subModal] || []).map(r => ({ ...r, _checked: e.target.checked })) }))
                    }} /></th>
                    <th>하위 속성 ID</th>
                    <th>속성명</th>
                    <th>타입</th>
                  </tr>
                </thead>
                <tbody>
                  {curSubList.length === 0
                    ? <tr><td colSpan={4} className={styles.tblEmpty}>하위 속성 없음</td></tr>
                    : curSubList.map((s, idx) => (
                      <tr key={s.subId + idx}>
                        <td><input type="checkbox" checked={!!s._checked} onChange={() => toggleSubCheck(idx)} /></td>
                        <td style={{ fontFamily:'monospace', fontSize:11 }}>{s.subId}</td>
                        <td>{s.subName}</td>
                        <td>{s.type}</td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => { alert('저장되었습니다.'); setSubModal(null) }}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setSubModal(null)}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
