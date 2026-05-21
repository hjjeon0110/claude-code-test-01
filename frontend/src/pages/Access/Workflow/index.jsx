import { useState } from 'react'
import styles from './Workflow.module.css'

const WORKFLOWS_INIT = [
  {
    id:'WF-001', name:'기본 승인 프로세스', condition:'전체 (기본)', status:'active',
    steps:[
      { name:'요청 제출', desc:'요청자가 접근 요청 제출', type:'submit' },
      { name:'1단계: 역할 소유자 승인', desc:'해당 역할의 주 소유자 검토', type:'approval', approver:'역할 소유자', condition:null },
      { name:'완료 처리', desc:'역할 자동 할당', type:'complete' },
    ]
  },
  {
    id:'WF-002', name:'고위험 역할 승인 프로세스', condition:'위험 등급 High 이상', status:'active',
    steps:[
      { name:'요청 제출', desc:'요청자가 접근 요청 제출', type:'submit' },
      { name:'1단계: 역할 소유자 승인', desc:'해당 역할의 주 소유자 검토', type:'approval', approver:'역할 소유자', condition:null },
      { name:'2단계: 보안 관리자 승인', desc:'보안팀 관리자 최종 검토', type:'approval', approver:'보안 관리자', condition:'Critical 등급 시 추가' },
      { name:'완료 처리', desc:'역할 자동 할당 + 감사 로그 기록', type:'complete' },
    ]
  },
  {
    id:'WF-003', name:'긴급 요청 프로세스', condition:'긴급 플래그 설정 시', status:'active',
    steps:[
      { name:'요청 제출 (긴급)', desc:'긴급 플래그 체크 필수', type:'submit' },
      { name:'1단계: 즉시 승인', desc:'역할 소유자 4시간 내 처리 (알림 발송)', type:'approval', approver:'역할 소유자', condition:'4시간 내 미처리 시 에스컬레이션' },
      { name:'완료 처리', desc:'즉시 역할 할당', type:'complete' },
    ]
  },
]

const INIT_FORM = { name:'', condition:'', stepCount:'1', approver1:'역할 소유자', approver2:'보안 관리자', escalation:'' }

function StepIcon({ type }) {
  if (type === 'submit') return <i className="fa-solid fa-paper-plane" style={{ color:'#2563eb' }} />
  if (type === 'complete') return <i className="fa-solid fa-circle-check" style={{ color:'#059669' }} />
  return <i className="fa-solid fa-user-check" style={{ color:'#f7941d' }} />
}

function StatusTag({ status }) {
  if (status === 'active') return <span className={`${styles.tag} ${styles.tagGreen}`}><i className="fa-solid fa-circle" style={{ fontSize:6 }} /> 활성</span>
  return <span className={`${styles.tag} ${styles.tagGray}`}>비활성</span>
}

export default function AccessWorkflow() {
  const [workflows, setWorkflows] = useState(WORKFLOWS_INIT)
  const [selectedId, setSelectedId] = useState('WF-001')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(INIT_FORM)

  const selectedWf = workflows.find(w => w.id === selectedId)

  function handleAddConfirm() {
    if (!form.name || !form.condition) { alert('워크플로우명과 적용 조건은 필수입니다.'); return }
    const steps = [
      { name:'요청 제출', desc:'요청자가 접근 요청 제출', type:'submit' },
      { name:'1단계: 승인', desc:`${form.approver1} 검토`, type:'approval', approver:form.approver1, condition:null },
    ]
    if (form.stepCount === '2') {
      steps.push({ name:'2단계: 승인', desc:`${form.approver2} 검토`, type:'approval', approver:form.approver2, condition:null })
    }
    steps.push({ name:'완료 처리', desc:'역할 자동 할당', type:'complete' })
    const newWf = {
      id: `WF-${String(workflows.length + 1).padStart(3, '0')}`,
      name: form.name,
      condition: form.condition,
      status: 'active',
      steps,
    }
    setWorkflows(prev => [...prev, newWf])
    setSelectedId(newWf.id)
    setForm(INIT_FORM)
    setShowModal(false)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 승인 워크플로우 설정</div>
            <div className={styles.cardTitle}>승인 워크플로우 설정</div>
          </div>
        </div>

        <div className={styles.splitArea}>
          {/* 좌측 */}
          <div className={styles.wfPanel}>
            <div className={styles.wfPanelHead}>
              <span className={styles.wfPanelTitle}>워크플로우 목록</span>
              <button className={`${styles.btn} ${styles.btnPrimary}`} style={{ height:26, fontSize:11 }} onClick={() => setShowModal(true)}>
                <i className="fa-solid fa-plus" /> 추가
              </button>
            </div>
            <div className={styles.wfList}>
              {workflows.map(wf => (
                <div
                  key={wf.id}
                  className={`${styles.wfItem} ${selectedId === wf.id ? styles.selected : ''}`}
                  onClick={() => setSelectedId(wf.id)}
                >
                  <div className={styles.wfName}>{wf.name}</div>
                  <div className={styles.wfMeta}>
                    <span>{wf.id}</span>
                    <span>{wf.steps.length - 2}단계</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 우측 */}
          <div className={styles.detailPanel}>
            {!selectedWf ? (
              <div className={styles.detailEmpty}>
                <i className="fa-solid fa-diagram-project" />
                <span>워크플로우를 선택하면 단계를 확인할 수 있습니다</span>
              </div>
            ) : (
              <>
                <div className={styles.detailHead}>
                  <div>
                    <div className={styles.detailTitle}>{selectedWf.name}</div>
                    <div className={styles.detailSub}>{selectedWf.id}</div>
                  </div>
                  <div className={styles.detailActions}>
                    <StatusTag status={selectedWf.status} />
                    <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => alert('워크플로우 수정 기능은 추후 지원됩니다.')}>
                      <i className="fa-solid fa-pen" /> 수정
                    </button>
                  </div>
                </div>

                <div className={styles.detailBody}>
                  <div className={styles.sectionLabel}>적용 조건</div>
                  <div className={styles.conditionInfo}>
                    <i className="fa-solid fa-filter" />
                    {selectedWf.condition}
                  </div>

                  <div className={styles.sectionLabel}>승인 단계</div>
                  <div className={styles.wfSteps}>
                    {selectedWf.steps.map((step, idx) => (
                      <div key={idx}>
                        <div className={styles.wfStepItem}>
                          <div className={`${styles.wfStepBox} ${styles[`type${step.type.charAt(0).toUpperCase() + step.type.slice(1)}`]}`}>
                            <div className={styles.wfStepName}>
                              <StepIcon type={step.type} />
                              {step.name}
                              {step.condition && (
                                <span className={styles.wfConditionBadge}>{step.condition}</span>
                              )}
                            </div>
                            <div className={styles.wfStepDesc}>{step.desc}</div>
                            {step.approver && (
                              <div className={styles.wfStepApprover}>
                                <i className="fa-solid fa-user" />
                                승인자: {step.approver}
                              </div>
                            )}
                          </div>
                        </div>
                        {idx < selectedWf.steps.length - 1 && (
                          <div className={styles.wfArrow}>
                            <i className="fa-solid fa-arrow-down" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 추가 모달 */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-diagram-project" style={{ color:'#f7941d' }} /> 워크플로우 추가</div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>워크플로우명<span className={styles.req}> *</span></label>
              <input className={styles.formInput} placeholder="워크플로우명 입력"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>적용 조건<span className={styles.req}> *</span></label>
              <input className={styles.formInput} placeholder="예: 위험 등급 High 이상"
                value={form.condition} onChange={e => setForm(f => ({ ...f, condition: e.target.value }))} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>단계 수</label>
              <select className={styles.formSelect} value={form.stepCount} onChange={e => setForm(f => ({ ...f, stepCount: e.target.value }))}>
                <option value="1">1단계</option>
                <option value="2">2단계</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>1단계 승인자<span className={styles.req}> *</span></label>
              <input className={styles.formInput} placeholder="1단계 승인자"
                value={form.approver1} onChange={e => setForm(f => ({ ...f, approver1: e.target.value }))} />
            </div>
            {form.stepCount === '2' && (
              <div className={styles.formRow}>
                <label className={styles.formLabel}>2단계 승인자</label>
                <input className={styles.formInput} placeholder="2단계 승인자"
                  value={form.approver2} onChange={e => setForm(f => ({ ...f, approver2: e.target.value }))} />
              </div>
            )}
            <div className={styles.formRow}>
              <label className={styles.formLabel}>에스컬레이션 (시간)</label>
              <input className={styles.formInput} placeholder="예: 4 (시간 단위)" type="number" min="1"
                value={form.escalation} onChange={e => setForm(f => ({ ...f, escalation: e.target.value }))} />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setShowModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleAddConfirm}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
