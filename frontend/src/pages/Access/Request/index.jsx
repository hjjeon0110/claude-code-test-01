import { useState } from 'react'
import styles from './Request.module.css'

const SYSTEM_ROLES = {
  ERP: [
    { id:'ROLE_ERP_ADMIN', name:'ERP 관리자', risk:'critical', sodConflict:true },
    { id:'ROLE_ERP_USER', name:'ERP 일반 사용자', risk:'low', sodConflict:false },
    { id:'ROLE_FINANCE_MGR', name:'재무 관리자', risk:'high', sodConflict:true },
    { id:'ROLE_PURCHASING', name:'구매 담당자', risk:'medium', sodConflict:true },
  ],
  HR: [
    { id:'ROLE_HR_VIEWER', name:'HR 조회자', risk:'low', sodConflict:false },
  ],
  MES: [
    { id:'ROLE_MES_VIEWER', name:'MES 조회자', risk:'low', sodConflict:false },
  ],
  DB: [
    { id:'ROLE_DB_ADMIN', name:'DB 관리자', risk:'critical', sodConflict:true },
    { id:'ROLE_DB_READER', name:'DB 읽기 전용', risk:'medium', sodConflict:false },
  ],
}

const ROLE_OWNERS = {
  'ROLE_ERP_ADMIN': '김병태',
  'ROLE_FINANCE_MGR': '권수완',
  'ROLE_HR_VIEWER': '신재호',
  'ROLE_DB_ADMIN': '김병태',
  'default': '관리자',
}

const RISK_LABEL = { low:'Low', medium:'Medium', high:'High', critical:'Critical' }

function RiskTag({ risk }) {
  const cls = { low: styles.tagGreen, medium: styles.tagOrange, high: styles.tagRed, critical: styles.tagCritical }
  return <span className={`${styles.tag} ${cls[risk] || styles.tagGray}`}>{RISK_LABEL[risk] || risk}</span>
}

function stepState(currentStep, stepNum) {
  if (stepNum < currentStep) return 'done'
  if (stepNum === currentStep) return 'current'
  return 'pending'
}

const INIT_ROLE_FORM = { system: 'ERP', roleId: '', urgent: false }
const INIT_ACCOUNT_FORM = { username: '', email: '', dept: '', title: '', userType: 'regular' }

export default function AccessRequest() {
  const [step, setStep] = useState(1)
  const [reqType, setReqType] = useState(null)          // 'add' | 'remove' | 'create'
  const [roleForm, setRoleForm] = useState(INIT_ROLE_FORM)
  const [accountForm, setAccountForm] = useState(INIT_ACCOUNT_FORM)
  const [justification, setJustification] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [reqId, setReqId] = useState('')

  const systemRoles = SYSTEM_ROLES[roleForm.system] || []
  const selectedRole = systemRoles.find(r => r.id === roleForm.roleId)

  function handleTypeSelect(type) { setReqType(type) }

  function handleStep1Next() {
    if (!reqType) { alert('요청 유형을 선택해주세요.'); return }
    setStep(2)
  }

  function handleStep2Next() {
    if (reqType === 'add' || reqType === 'remove') {
      if (!roleForm.roleId) { alert('역할을 선택해주세요.'); return }
    } else {
      if (!accountForm.username || !accountForm.email) { alert('사용자명과 이메일은 필수입니다.'); return }
    }
    setStep(3)
  }

  function handleSubmit() {
    if (!justification || justification.trim().length < 10) {
      alert('요청 사유를 10자 이상 입력해주세요.')
      return
    }
    const id = `REQ-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`
    setReqId(id)
    setSubmitted(true)
  }

  function handleReset() {
    setStep(1); setReqType(null)
    setRoleForm(INIT_ROLE_FORM); setAccountForm(INIT_ACCOUNT_FORM)
    setJustification(''); setSubmitted(false); setReqId('')
  }

  const typeLabels = { add:'역할 추가', remove:'역할 해제', create:'계정 생성' }
  const owner = selectedRole ? (ROLE_OWNERS[selectedRole.id] || ROLE_OWNERS.default) : ROLE_OWNERS.default

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>접근 관리 <b>›</b> 요청 신청</div>
            <div className={styles.cardTitle}>요청 신청</div>
          </div>
        </div>

        <div className={styles.cardBody}>
          {submitted ? (
            <div className={styles.successWrap}>
              <div className={styles.successIcon}><i className="fa-solid fa-circle-check" /></div>
              <div className={styles.successTitle}>요청이 정상적으로 접수되었습니다</div>
              <div className={styles.successDesc}>
                담당 승인자에게 알림이 발송되었습니다.<br />요청 현황은 [요청 현황 조회] 메뉴에서 확인하실 수 있습니다.
              </div>
              <div className={styles.successReqId}>{reqId}</div>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleReset}>
                <i className="fa-solid fa-plus" /> 새 요청 신청
              </button>
            </div>
          ) : (
            <>
              {/* 스텝 인디케이터 */}
              <div className={styles.stepIndicator}>
                <div className={styles.step}>
                  <div className={`${styles.stepCircle} ${styles[stepState(step, 1)]}`}>
                    {stepState(step, 1) === 'done' ? <i className="fa-solid fa-check" /> : '1'}
                  </div>
                  <span className={`${styles.stepLabel} ${stepState(step, 1) === 'pending' ? styles.pending : ''}`}>요청 유형 선택</span>
                </div>
                <div className={`${styles.stepLine} ${step > 1 ? styles.done : ''}`} />
                <div className={styles.step}>
                  <div className={`${styles.stepCircle} ${styles[stepState(step, 2)]}`}>
                    {stepState(step, 2) === 'done' ? <i className="fa-solid fa-check" /> : '2'}
                  </div>
                  <span className={`${styles.stepLabel} ${stepState(step, 2) === 'pending' ? styles.pending : ''}`}>대상 선택</span>
                </div>
                <div className={`${styles.stepLine} ${step > 2 ? styles.done : ''}`} />
                <div className={styles.step}>
                  <div className={`${styles.stepCircle} ${styles[stepState(step, 3)]}`}>
                    {stepState(step, 3) === 'done' ? <i className="fa-solid fa-check" /> : '3'}
                  </div>
                  <span className={`${styles.stepLabel} ${stepState(step, 3) === 'pending' ? styles.pending : ''}`}>사유 입력 &amp; 확인</span>
                </div>
              </div>

              {/* Step 1 */}
              {step === 1 && (
                <>
                  <div className={styles.typeCards}>
                    <div
                      className={`${styles.typeCard} ${reqType === 'add' ? styles.selected : ''}`}
                      onClick={() => handleTypeSelect('add')}
                    >
                      <div className={styles.typeCardIcon}><i className="fa-solid fa-shield-plus" /></div>
                      <div className={styles.typeCardTitle}>역할 추가</div>
                      <div className={styles.typeCardDesc}>역할/권한을 새로<br />요청합니다</div>
                    </div>
                    <div
                      className={`${styles.typeCard} ${reqType === 'remove' ? styles.selected : ''}`}
                      onClick={() => handleTypeSelect('remove')}
                    >
                      <div className={styles.typeCardIcon}><i className="fa-solid fa-shield-minus" /></div>
                      <div className={styles.typeCardTitle}>역할 해제</div>
                      <div className={styles.typeCardDesc}>보유 중인 역할을<br />반납합니다</div>
                    </div>
                    <div
                      className={`${styles.typeCard} ${reqType === 'create' ? styles.selected : ''}`}
                      onClick={() => handleTypeSelect('create')}
                    >
                      <div className={styles.typeCardIcon}><i className="fa-solid fa-user-plus" /></div>
                      <div className={styles.typeCardTitle}>계정 생성</div>
                      <div className={styles.typeCardDesc}>새 사용자 계정을<br />생성합니다</div>
                    </div>
                  </div>
                  <div className={styles.footerBtns}>
                    <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleStep1Next}>
                      다음 <i className="fa-solid fa-arrow-right" />
                    </button>
                  </div>
                </>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <>
                  <div className={styles.formSection}>
                    {(reqType === 'add' || reqType === 'remove') ? (
                      <>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>대상 시스템<span className={styles.req}> *</span></label>
                          <select className={styles.formSelect}
                            value={roleForm.system}
                            onChange={e => setRoleForm(f => ({ ...f, system: e.target.value, roleId: '' }))}>
                            {Object.keys(SYSTEM_ROLES).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>역할<span className={styles.req}> *</span></label>
                          <select className={styles.formSelect}
                            value={roleForm.roleId}
                            onChange={e => setRoleForm(f => ({ ...f, roleId: e.target.value }))}>
                            <option value="">역할을 선택하세요</option>
                            {systemRoles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                          </select>
                        </div>
                        <div className={styles.urgentRow}
                          onClick={() => setRoleForm(f => ({ ...f, urgent: !f.urgent }))}>
                          <input type="checkbox" checked={roleForm.urgent} readOnly />
                          <label><i className="fa-solid fa-bolt" style={{ color:'#e07800' }} /> 긴급 요청 — 1단계 승인 적용</label>
                        </div>
                        {selectedRole?.sodConflict && (
                          <div className={styles.warnBanner}>
                            <i className="fa-solid fa-triangle-exclamation" />
                            <div className={styles.warnBannerText}>
                              <strong>SoD 충돌 경고:</strong> 선택한 역할은 현재 보유 역할과 SoD 충돌이 발생할 수 있습니다. 승인 과정에서 추가 검토가 진행됩니다.
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>사용자명<span className={styles.req}> *</span></label>
                          <input className={styles.formInput} placeholder="사용자명 입력"
                            value={accountForm.username}
                            onChange={e => setAccountForm(f => ({ ...f, username: e.target.value }))} />
                        </div>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>이메일<span className={styles.req}> *</span></label>
                          <input className={styles.formInput} placeholder="이메일 주소 입력" type="email"
                            value={accountForm.email}
                            onChange={e => setAccountForm(f => ({ ...f, email: e.target.value }))} />
                        </div>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>부서</label>
                          <input className={styles.formInput} placeholder="부서명 입력"
                            value={accountForm.dept}
                            onChange={e => setAccountForm(f => ({ ...f, dept: e.target.value }))} />
                        </div>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>직책</label>
                          <input className={styles.formInput} placeholder="직책 입력"
                            value={accountForm.title}
                            onChange={e => setAccountForm(f => ({ ...f, title: e.target.value }))} />
                        </div>
                        <div className={styles.formRow}>
                          <label className={styles.formLabel}>사용자 타입</label>
                          <select className={styles.formSelect}
                            value={accountForm.userType}
                            onChange={e => setAccountForm(f => ({ ...f, userType: e.target.value }))}>
                            <option value="regular">일반 사용자</option>
                            <option value="admin">관리자</option>
                            <option value="service">서비스 계정</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                  <div className={styles.footerBtns}>
                    <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setStep(1)}>
                      <i className="fa-solid fa-arrow-left" /> 이전
                    </button>
                    <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleStep2Next}>
                      다음 <i className="fa-solid fa-arrow-right" />
                    </button>
                  </div>
                </>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <>
                  <div className={styles.formSection}>
                    <div className={styles.formRow}>
                      <label className={styles.formLabel}>요청 사유<span className={styles.req}> *</span></label>
                      <div style={{ flex:1 }}>
                        <textarea className={styles.formTextarea}
                          placeholder="요청 사유를 상세히 입력해주세요 (최소 10자)"
                          value={justification}
                          onChange={e => setJustification(e.target.value)}
                          style={{ minHeight:90 }}
                        />
                        <div className={styles.charCount}>{justification.length}자 (최소 10자)</div>
                      </div>
                    </div>
                  </div>

                  {/* 요청 요약 박스 */}
                  <div className={styles.summaryBox}>
                    <div className={styles.summaryTitle}><i className="fa-solid fa-file-lines" /> 요청 요약</div>
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryKey}>요청 유형</span>
                      <span className={styles.summaryVal}>{typeLabels[reqType]}</span>
                    </div>
                    {(reqType === 'add' || reqType === 'remove') ? (
                      <>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>대상 역할</span>
                          <span className={styles.summaryVal}>{selectedRole ? `${selectedRole.name} (${roleForm.system} 시스템)` : '-'}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>위험 등급</span>
                          <span className={styles.summaryVal}>
                            {selectedRole ? <RiskTag risk={selectedRole.risk} /> : '-'}
                            {selectedRole?.risk === 'critical' && ' ⚠'}
                          </span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>긴급 여부</span>
                          <span className={styles.summaryVal}>{roleForm.urgent ? '⚡ 긴급 요청' : '일반'}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>예상 승인자</span>
                          <span className={styles.summaryVal}>{owner} (주 소유자)</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>사용자명</span>
                          <span className={styles.summaryVal}>{accountForm.username || '-'}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>이메일</span>
                          <span className={styles.summaryVal}>{accountForm.email || '-'}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>부서 / 직책</span>
                          <span className={styles.summaryVal}>{accountForm.dept || '-'} / {accountForm.title || '-'}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span className={styles.summaryKey}>예상 승인자</span>
                          <span className={styles.summaryVal}>관리자</span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className={styles.footerBtns}>
                    <button className={`${styles.btn} ${styles.btnOutline}`} onClick={() => setStep(2)}>
                      <i className="fa-solid fa-arrow-left" /> 이전
                    </button>
                    <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSubmit}>
                      <i className="fa-solid fa-paper-plane" /> 제출
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
