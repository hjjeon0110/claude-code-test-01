import { useState } from 'react'
import styles from './BatchScheduler.module.css'

const PROV_SYSTEMS = [
  { id:'PROV-01', name:'ERP 시스템', type:'DBMS', desc:'ERP 계정 프로비저닝', status:'connected' },
  { id:'PROV-02', name:'HR 포털', type:'SCIM', desc:'HR 포털 계정 프로비저닝', status:'connected' },
  { id:'PROV-03', name:'MES 시스템', type:'DBMS', desc:'MES 계정 프로비저닝', status:'disconnected' },
]

const INIT_BATCH = {
  'PROV-01': [
    { id:'PROV-FULL', name:'ERP 전체 프로비저닝', desc:'ERP 전체 계정 동기화', type:'FULL', status:'active', scriptPath:'/scripts/erp_full_prov.sh', params:'-mode full -target erp', isRunning:false, lastRun:'2026-05-21 02:00', nextRun:'2026-05-28 02:00', schedule:'매주', hour:'02', minute:'00', checked:false },
    { id:'PROV-DELTA', name:'ERP 증분 프로비저닝', desc:'변경 계정만 동기화', type:'DELTA', status:'active', scriptPath:'/scripts/erp_delta_prov.sh', params:'-mode delta', isRunning:true, lastRun:'2026-05-21 04:30', nextRun:'2026-05-21 16:30', schedule:'매일 2회', hour:'04', minute:'30', checked:false },
    { id:'PROV-RT', name:'실시간 프로비저닝', desc:'이벤트 기반 즉시 프로비저닝', type:'REALTIME', status:'active', scriptPath:'/scripts/erp_rt_prov.sh', params:'-mode realtime', isRunning:true, lastRun:'2026-05-21 09:12', nextRun:'이벤트 기반', schedule:'이벤트', hour:'-', minute:'-', checked:false },
  ],
  'PROV-02': [
    { id:'SCIM-FULL', name:'HR 포털 전체 동기화', desc:'HR 포털 전체 계정', type:'FULL', status:'active', scriptPath:'/scripts/hr_scim_full.sh', params:'', isRunning:false, lastRun:'2026-05-21 05:00', nextRun:'2026-05-28 05:00', schedule:'매주', hour:'05', minute:'00', checked:false },
  ]
}

const BLANK_FORM = { id:'', name:'', desc:'', type:'FULL', scriptPath:'', params:'' }

let nextBatchId = 300

function typeColor(type) {
  if (type === 'FULL') return styles.tagBlue
  if (type === 'DELTA') return styles.tagOrange
  if (type === 'REALTIME') return styles.tagGreen
  return styles.tagGray
}

export default function ProvBatchScheduler() {
  const [selectedSys, setSelectedSys] = useState('PROV-01')
  const [batches, setBatches] = useState(INIT_BATCH)
  const [selectedBatch, setSelectedBatch] = useState('PROV-FULL')
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState(BLANK_FORM)

  const rows = batches[selectedSys] || []
  const cur = rows.find(b => b.id === selectedBatch)

  function setField(key, val) {
    setBatches(prev => {
      const list = (prev[selectedSys] || []).map(b => b.id === selectedBatch ? { ...b, [key]: val } : b)
      return { ...prev, [selectedSys]: list }
    })
  }

  function openAdd() {
    setFormData({ ...BLANK_FORM, id:`PROV-${nextBatchId}` })
    setModal({ mode:'add' })
  }

  function openEdit(batch) {
    setFormData({ id:batch.id, name:batch.name, desc:batch.desc, type:batch.type, scriptPath:batch.scriptPath, params:batch.params })
    setModal({ mode:'edit', batchId: batch.id })
  }

  function handleDelete(batchId) {
    if (!window.confirm('삭제하시겠습니까?')) return
    setBatches(prev => ({ ...prev, [selectedSys]: (prev[selectedSys] || []).filter(b => b.id !== batchId) }))
    if (selectedBatch === batchId) setSelectedBatch('')
  }

  function handleModalSave() {
    if (!formData.name || !formData.scriptPath) { alert('필수 항목을 입력하세요.'); return }
    if (modal.mode === 'add') {
      const newBatch = {
        ...formData, id: `PROV-${nextBatchId++}`, status:'active',
        isRunning:false, lastRun:'-', nextRun:'-', schedule:'매일', hour:'00', minute:'00', checked:false
      }
      setBatches(prev => ({ ...prev, [selectedSys]: [...(prev[selectedSys] || []), newBatch] }))
    } else {
      setBatches(prev => ({
        ...prev,
        [selectedSys]: (prev[selectedSys] || []).map(b =>
          b.id === modal.batchId ? { ...b, ...formData } : b
        )
      }))
    }
    setModal(null)
    alert('저장되었습니다.')
  }

  function handleStart() {
    setField('isRunning', true)
    alert(`${cur?.name} 스케줄러가 시작되었습니다.`)
  }

  function handleStop() {
    setField('isRunning', false)
    alert(`${cur?.name} 스케줄러가 중지되었습니다.`)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>프로비저닝 <b>›</b> 배치 스케줄러</div>
            <div className={styles.cardTitle}>배치 스케줄러</div>
          </div>
        </div>

        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>대상 시스템 선택</span>
          {PROV_SYSTEMS.map(s => (
            <div key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => { setSelectedSys(s.id); setSelectedBatch('') }}
            >
              <span className={`${styles.statusDot} ${s.status === 'connected' ? styles.dotGreen : styles.dotGray}`} />
              {s.name}
              <span className={styles.sysTypeBadge}>{s.type}</span>
            </div>
          ))}
        </div>

        <div className={styles.splitArea}>
          {/* left */}
          <div className={styles.leftPanel}>
            <div className={styles.leftHead}>
              <span className={styles.leftHeadTitle}>배치 목록</span>
              <button className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`} onClick={openAdd}>
                <i className="fa-solid fa-plus" /> 신규 등록
              </button>
            </div>
            <div className={styles.leftBody}>
              <div className={styles.tblWrap}>
                <table className={styles.tbl}>
                  <thead>
                    <tr>
                      <th>아이디</th>
                      <th>명칭</th>
                      <th>프로비저닝 타입</th>
                      <th>상태</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0
                      ? <tr><td colSpan={5} className={styles.tblEmpty}>배치 없음</td></tr>
                      : rows.map(b => (
                        <tr key={b.id}
                          className={selectedBatch === b.id ? styles.rowSelected : ''}
                          style={{ cursor:'pointer' }}
                          onClick={() => setSelectedBatch(b.id)}
                        >
                          <td style={{ fontFamily:'monospace', fontSize:11 }}>{b.id}</td>
                          <td style={{ fontWeight:600 }}>{b.name}</td>
                          <td>
                            <span className={`${styles.tag} ${typeColor(b.type)}`}>{b.type}</span>
                          </td>
                          <td>
                            {b.isRunning
                              ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>실행 중</span>
                              : <span className={`${styles.tag} ${styles.tagGray}`}>중지</span>
                            }
                          </td>
                          <td onClick={e => e.stopPropagation()}>
                            <div className={styles.btnGroup}>
                              <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={() => openEdit(b)}>
                                <i className="fa-solid fa-pen" />
                              </button>
                              <button className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`} onClick={() => handleDelete(b.id)}>
                                <i className="fa-solid fa-trash" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* right */}
          {!cur
            ? <div className={styles.noSelection}>배치를 선택하세요.</div>
            : (
              <div className={styles.rightPanel}>
                <div className={styles.rightHead}>{cur.name} — 스케줄러</div>
                <div className={styles.rightBody}>
                  {/* status */}
                  <div className={styles.statusCard}>
                    <div className={styles.statusRow}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span className={`${styles.tag} ${typeColor(cur.type)}`}>{cur.type}</span>
                        {cur.isRunning
                          ? <span className={`${styles.tag} ${styles.tagGreen}`}><span className={styles.dot}/>실행 중</span>
                          : <span className={`${styles.tag} ${styles.tagGray}`}><span className={styles.dot}/>중지됨</span>
                        }
                      </div>
                      <div>
                        {cur.isRunning
                          ? <button className={`${styles.btn} ${styles.btnRed}`} onClick={handleStop}><i className="fa-solid fa-stop" /> 중지</button>
                          : <button className={`${styles.btn} ${styles.btnGreen}`} onClick={handleStart}><i className="fa-solid fa-play" /> 시작</button>
                        }
                      </div>
                    </div>
                    <div className={styles.statusMeta}>
                      <div className={styles.statusMetaItem}>
                        <span className={styles.statusMetaLabel}>마지막 실행</span>
                        <span className={styles.statusMetaValue}>{cur.lastRun}</span>
                      </div>
                      <div className={styles.statusMetaItem}>
                        <span className={styles.statusMetaLabel}>다음 실행</span>
                        <span className={styles.statusMetaValue}>{cur.nextRun}</span>
                      </div>
                      <div className={styles.statusMetaItem}>
                        <span className={styles.statusMetaLabel}>스크립트 경로</span>
                        <span className={styles.statusMetaValue} style={{ fontFamily:'monospace', fontSize:11 }}>{cur.scriptPath}</span>
                      </div>
                      <div className={styles.statusMetaItem}>
                        <span className={styles.statusMetaLabel}>파라미터</span>
                        <span className={styles.statusMetaValue} style={{ fontFamily:'monospace', fontSize:11 }}>{cur.params || '—'}</span>
                      </div>
                    </div>
                  </div>

                  {/* settings */}
                  <div className={styles.formSection}>
                    <div className={styles.formSectionTitle}><i className="fa-solid fa-clock" /> 스케줄 설정</div>
                    <div className={styles.formRow}>
                      <span className={styles.formLabel}>실행 주기</span>
                      <select className={styles.formSelect} value={cur.schedule} onChange={e => setField('schedule', e.target.value)}>
                        {['매시간','매일','매주','매일 2회','이벤트','Cron 직접 입력'].map(o => <option key={o}>{o}</option>)}
                      </select>
                    </div>
                    <div className={styles.formRow}>
                      <span className={styles.formLabel}>실행 시간</span>
                      <div className={styles.timeGroup}>
                        <input className={styles.timeInput} maxLength={2} value={cur.hour} onChange={e => setField('hour', e.target.value)} />
                        <span className={styles.timeSep}>:</span>
                        <input className={styles.timeInput} maxLength={2} value={cur.minute} onChange={e => setField('minute', e.target.value)} />
                      </div>
                    </div>
                    <div className={styles.actionRow}>
                      <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => alert('저장되었습니다.')}>
                        <i className="fa-solid fa-floppy-disk" /> 수정
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          }
        </div>
      </div>

      {/* Add/Edit modal */}
      {modal && (
        <div className={styles.overlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalTitle}>
              <i className={`fa-solid ${modal.mode === 'add' ? 'fa-plus' : 'fa-pen'}`} />
              {modal.mode === 'add' ? '배치 신규 등록' : '배치 수정'}
            </div>
            {[
              { key:'id', label:'아이디', required:true, readOnly: modal.mode === 'edit' },
              { key:'name', label:'명칭', required:true },
              { key:'desc', label:'설명' },
              { key:'scriptPath', label:'스크립트 경로', required:true },
              { key:'params', label:'파라미터' },
            ].map(f => (
              <div className={styles.modalFormRow} key={f.key}>
                <span className={styles.modalLabel}>{f.label}{f.required && <span className={styles.required}> *</span>}</span>
                <input
                  className={styles.modalInput}
                  value={formData[f.key] || ''}
                  onChange={e => setFormData(p => ({ ...p, [f.key]: e.target.value }))}
                  readOnly={f.readOnly}
                  style={f.readOnly ? { background:'#f8f8f8', color:'#606080', border:'1px solid #f0f0f0' } : {}}
                />
              </div>
            ))}
            <div className={styles.modalFormRow}>
              <span className={styles.modalLabel}>프로비저닝 타입 <span className={styles.required}>*</span></span>
              <select className={styles.modalSelect} value={formData.type} onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}>
                <option value="FULL">FULL</option>
                <option value="DELTA">DELTA</option>
                <option value="REALTIME">REALTIME</option>
              </select>
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleModalSave}>확인</button>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setModal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
