import { useState } from 'react'
import styles from './SourceMsad.module.css'

const HR_SYSTEMS = [
  { id:'HR-01', name:'SAP HR', type:'DBMS', desc:'SAP 인사 시스템 (DBMS)', status:'connected' },
  { id:'HR-02', name:'AD 동기화', type:'MS-AD', desc:'Active Directory 동기화', status:'connected' },
  { id:'HR-03', name:'SCIM HR', type:'SCIM', desc:'SCIM 방식 HR', status:'disconnected' },
]

const MSAD_SOURCES = {
  'HR-02': {
    sources: [
      { id:'AD-USR', name:'AD 사용자', baseDn:'OU=Users,DC=example,DC=com', entityCount:15 },
    ],
    entities: {
      'AD-USR': [
        { attrId:'sAMAccountName', attrName:'계정 이름', dataType:'String', multiValue:false, isUsed:true },
        { attrId:'displayName', attrName:'표시 이름', dataType:'String', multiValue:false, isUsed:true },
        { attrId:'mail', attrName:'이메일', dataType:'String', multiValue:false, isUsed:true },
        { attrId:'department', attrName:'부서', dataType:'String', multiValue:false, isUsed:true },
        { attrId:'title', attrName:'직책', dataType:'String', multiValue:false, isUsed:true },
        { attrId:'memberOf', attrName:'그룹 멤버십', dataType:'String', multiValue:true, isUsed:false },
        { attrId:'telephoneNumber', attrName:'전화번호', dataType:'String', multiValue:false, isUsed:false },
      ]
    }
  }
}

const AD_TREE = {
  dn:'DC=example,DC=com', label:'DC=example,DC=com', expanded:true,
  children:[
    { dn:'OU=Users,DC=example,DC=com', label:'OU=Users', children:[
      { dn:'OU=IT,OU=Users,DC=example,DC=com', label:'OU=IT', children:[] },
      { dn:'OU=HR,OU=Users,DC=example,DC=com', label:'OU=HR', children:[] },
    ]},
    { dn:'OU=Groups,DC=example,DC=com', label:'OU=Groups', children:[] },
  ]
}

function TreeNode({ node, selectedDn, onSelect }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <div
        className={`${styles.treeNode} ${selectedDn === node.dn ? styles.treeNodeSelected : ''}`}
        onClick={() => onSelect(node.dn)}
      >
        {node.children && node.children.length > 0 && (
          <i className={`fa-solid ${open ? 'fa-caret-down' : 'fa-caret-right'}`}
            style={{ fontSize:10, color:'#b0b0b0' }}
            onClick={e => { e.stopPropagation(); setOpen(p => !p) }}
          />
        )}
        {(!node.children || node.children.length === 0) && <span style={{ width:10 }} />}
        <i className="fa-solid fa-folder" style={{ fontSize:11, color:'#f7941d' }} />
        {node.label}
      </div>
      {open && node.children && node.children.length > 0 && (
        <div className={styles.treeChildren}>
          {node.children.map(child => (
            <TreeNode key={child.dn} node={child} selectedDn={selectedDn} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function SourceMsad() {
  const [selectedSys, setSelectedSys] = useState('HR-02')
  const [selectedSrc, setSelectedSrc] = useState('AD-USR')
  const [baseDnMap, setBaseDnMap] = useState({ 'AD-USR':'OU=Users,DC=example,DC=com' })
  const [showDnModal, setShowDnModal] = useState(false)
  const [showOcModal, setShowOcModal] = useState(false)
  const [treeSel, setTreeSel] = useState('')
  const [ocQuery, setOcQuery] = useState('')

  const sysData = MSAD_SOURCES[selectedSys]
  const sources = sysData?.sources || []
  const curEntities = sysData?.entities[selectedSrc] || []

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>HR 동기화 <b>›</b> 소스 속성 설정 — MS-AD</div>
            <div className={styles.cardTitle}>소스 속성 설정 — MS-AD</div>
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
              <span style={{ background:'#f5f5f5', color:'#606080', padding:'1px 7px', borderRadius:20, fontSize:11, fontWeight:600 }}>{sources.length}</span>
            </div>
            <div className={styles.sourcePanelBody}>
              {sources.length === 0
                ? <div className={styles.panelEmpty}>원장 없음</div>
                : sources.map(src => (
                  <div key={src.id}
                    className={`${styles.sourceItem} ${selectedSrc === src.id ? styles.sourceItemSelected : ''}`}
                    onClick={() => setSelectedSrc(src.id)}
                  >
                    <span className={styles.sourceItemName}>{src.name}</span>
                    <span className={styles.sourceItemMeta}>{src.entityCount}개 속성</span>
                  </div>
                ))
              }
            </div>
          </div>

          {/* right */}
          {!selectedSrc || !sysData
            ? <div className={styles.noSystem}>원장을 선택하세요.</div>
            : (
              <div className={styles.rightPanel}>
                <div className={styles.rightTop}>
                  <span className={styles.inlineLabel}>Base DN</span>
                  <input className={styles.inlineInput} value={baseDnMap[selectedSrc] || ''} onChange={e => setBaseDnMap(p => ({ ...p, [selectedSrc]: e.target.value }))} style={{ width:280 }} />
                  <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowDnModal(true)}>
                    <i className="fa-solid fa-magnifying-glass" /> 조회
                  </button>
                  <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowOcModal(true)}>
                    <i className="fa-solid fa-sitemap" /> ObjectClass로 조회
                  </button>
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => alert('Base DN이 저장되었습니다.')}>
                    <i className="fa-solid fa-floppy-disk" /> 수정
                  </button>
                </div>

                <div className={styles.rightBody}>
                  <div className={styles.tblWrap}>
                    <table className={styles.tbl}>
                      <thead>
                        <tr>
                          <th>속성 ID</th>
                          <th>속성명</th>
                          <th>데이터 타입</th>
                          <th>다중값 여부</th>
                          <th>사용 여부</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {curEntities.length === 0
                          ? <tr><td colSpan={6} className={styles.tblEmpty}>데이터 없음</td></tr>
                          : curEntities.map(attr => (
                            <tr key={attr.attrId}>
                              <td style={{ fontFamily:'monospace', fontSize:11 }}>{attr.attrId}</td>
                              <td>{attr.attrName}</td>
                              <td><span className={`${styles.tag} ${styles.tagBlue}`}>{attr.dataType}</span></td>
                              <td>{attr.multiValue ? <span className={`${styles.tag} ${styles.tagOrange}`}>다중값</span> : <span className={`${styles.tag} ${styles.tagGray}`}>단일값</span>}</td>
                              <td>{attr.isUsed ? <span className={`${styles.tag} ${styles.tagGreen}`}>사용</span> : <span className={`${styles.tag} ${styles.tagGray}`}>미사용</span>}</td>
                              <td>
                                <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => alert(`${attr.attrId} 수정`)}>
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

      {/* Base DN tree modal */}
      {showDnModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-sitemap" /> AD 구조 조회</div>
            <div className={styles.adTree}>
              <TreeNode node={AD_TREE} selectedDn={treeSel} onSelect={setTreeSel} />
            </div>
            {treeSel && <div style={{ fontSize:12, color:'#3a3a5c', marginBottom:8 }}>선택: <strong>{treeSel}</strong></div>}
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => {
                if (treeSel) setBaseDnMap(p => ({ ...p, [selectedSrc]: treeSel }))
                setShowDnModal(false)
              }}>선택</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowDnModal(false)}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* ObjectClass modal */}
      {showOcModal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}><i className="fa-solid fa-magnifying-glass" /> ObjectClass로 조회</div>
            <div className={styles.modalSearchRow}>
              <span style={{ fontSize:12, color:'#787878' }}>ObjectClass명</span>
              <input className={styles.modalInput} value={ocQuery} onChange={e => setOcQuery(e.target.value)} placeholder="user" />
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => alert('조회 완료')}>
                <i className="fa-solid fa-magnifying-glass" /> 조회
              </button>
            </div>
            <div className={styles.tblWrap}>
              <table className={styles.tbl}>
                <thead>
                  <tr><th>속성 ID</th><th>속성명</th><th>데이터 타입</th></tr>
                </thead>
                <tbody>
                  <tr><td style={{ fontFamily:'monospace', fontSize:11 }}>cn</td><td>일반 이름</td><td>String</td></tr>
                  <tr><td style={{ fontFamily:'monospace', fontSize:11 }}>objectClass</td><td>객체 클래스</td><td>String</td></tr>
                  <tr><td style={{ fontFamily:'monospace', fontSize:11 }}>distinguishedName</td><td>고유 이름</td><td>String</td></tr>
                </tbody>
              </table>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowOcModal(false)}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
