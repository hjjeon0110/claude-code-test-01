import { useState } from 'react'
import styles from './PwPolicy.module.css'

const VIOLATION_ACTIONS = [
  { value: 'ignore',    label: '그냥 둠' },
  { value: 'warn',      label: '경고만 함' },
  { value: 'noservice', label: '서비스 사용 금지' },
  { value: 'nologin',   label: '로그인 제한' },
]

export default function PwPolicy() {
  const [commonPolicy, setCommonPolicy] = useState({
    minLen: 8,
    maxLen: 20,
    requireUpper: false,
    requireLower: false,
    requireNumber: true,
    requireSpecial: false,
    useSalt: true,
  })

  const [expirePolicy, setExpirePolicy] = useState({
    changeCycle: 90,
    minKeepDays: 1,
    historyCount: 5,
    lockOnExpire: false,
    warnDays: 7,
    violationAction: 'warn',
  })

  // 필수 요소 개수로 강도 계산
  const requiredCount = [
    commonPolicy.requireUpper,
    commonPolicy.requireLower,
    commonPolicy.requireNumber,
    commonPolicy.requireSpecial,
  ].filter(Boolean).length

  const strength = requiredCount <= 1 ? 'weak' : requiredCount <= 3 ? 'medium' : 'strong'
  const strengthLabel = { weak: '약', medium: '보통', strong: '강' }[strength]

  function handleSaveCommon() {
    alert('공통 비밀번호 정책이 저장되었습니다.')
  }

  function handleSaveExpire() {
    alert('비밀번호 만료 정책이 저장되었습니다.')
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 관리 <b>›</b> 계정 정책 <b>›</b> 비밀번호 정책</div>
            <div className={styles.cardTitle}>비밀번호 정책</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          {/* 섹션 1: 공통 비밀번호 정책 */}
          <div className={styles.policyCard}>
            <div className={styles.formSection}>
              <div className={styles.sectionTitle}>
                <i className="fa-solid fa-lock" />
                공통 비밀번호 정책
              </div>

              {/* 최소 길이 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>비밀번호 최소 길이</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={1}
                    max={commonPolicy.maxLen}
                    value={commonPolicy.minLen}
                    onChange={e => setCommonPolicy(p => ({ ...p, minLen: Math.max(1, Math.min(p.maxLen, Number(e.target.value))) }))}
                  />
                  <span className={styles.unit}>자 이상</span>
                </div>
              </div>

              {/* 최대 길이 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>비밀번호 최대 길이</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={commonPolicy.minLen}
                    max={128}
                    value={commonPolicy.maxLen}
                    onChange={e => setCommonPolicy(p => ({ ...p, maxLen: Math.max(p.minLen, Math.min(128, Number(e.target.value))) }))}
                  />
                  <span className={styles.unit}>자 이하</span>
                </div>
              </div>

              {/* 대문자 포함 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>대문자 포함 여부</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireUpper" checked={commonPolicy.requireUpper === true}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireUpper: true }))} /> 필수
                    </label>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireUpper" checked={commonPolicy.requireUpper === false}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireUpper: false }))} /> 선택
                    </label>
                  </div>
                </div>
              </div>

              {/* 소문자 포함 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>소문자 포함 여부</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireLower" checked={commonPolicy.requireLower === true}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireLower: true }))} /> 필수
                    </label>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireLower" checked={commonPolicy.requireLower === false}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireLower: false }))} /> 선택
                    </label>
                  </div>
                </div>
              </div>

              {/* 숫자 포함 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>숫자 포함 여부</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireNumber" checked={commonPolicy.requireNumber === true}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireNumber: true }))} /> 필수
                    </label>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireNumber" checked={commonPolicy.requireNumber === false}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireNumber: false }))} /> 선택
                    </label>
                  </div>
                </div>
              </div>

              {/* 특수문자 포함 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>특수문자 포함 여부</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireSpecial" checked={commonPolicy.requireSpecial === true}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireSpecial: true }))} /> 필수
                    </label>
                    <label className={styles.radioItem}>
                      <input type="radio" name="requireSpecial" checked={commonPolicy.requireSpecial === false}
                        onChange={() => setCommonPolicy(p => ({ ...p, requireSpecial: false }))} /> 선택
                    </label>
                  </div>
                </div>
              </div>

              {/* Salt 비밀번호 사용 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>Salt 비밀번호 사용</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioItem}>
                      <input type="radio" name="useSalt" checked={commonPolicy.useSalt === true}
                        onChange={() => setCommonPolicy(p => ({ ...p, useSalt: true }))} /> 사용
                    </label>
                    <label className={styles.radioItem}>
                      <input type="radio" name="useSalt" checked={commonPolicy.useSalt === false}
                        onChange={() => setCommonPolicy(p => ({ ...p, useSalt: false }))} /> 미사용
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* 강도 미리보기 */}
            <div className={styles.formSection}>
              <div className={styles.sectionTitle}>
                <i className="fa-solid fa-chart-bar" />
                비밀번호 강도 미리보기
              </div>
              <div className={styles.strengthWrap}>
                <div className={styles.strengthLabel}>
                  현재 설정 기준 비밀번호 강도 (필수 요소 {requiredCount}개)
                </div>
                <div className={styles.strengthBar}>
                  <div className={`${styles.strengthSeg} ${requiredCount >= 1 ? styles[strength] : ''}`} />
                  <div className={`${styles.strengthSeg} ${requiredCount >= 2 ? styles[strength] : ''}`} />
                  <div className={`${styles.strengthSeg} ${requiredCount >= 3 ? styles[strength] : ''}`} />
                  <div className={`${styles.strengthSeg} ${requiredCount >= 4 ? styles[strength] : ''}`} />
                </div>
                <div className={`${styles.strengthText} ${styles[strength]}`}>
                  {strengthLabel}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSaveCommon}>
                <i className="fa-solid fa-floppy-disk" /> 수정
              </button>
            </div>
          </div>

          {/* 섹션 2: 비밀번호 만료 정책 */}
          <div className={styles.policyCard}>
            <div className={styles.formSection}>
              <div className={styles.sectionTitle}>
                <i className="fa-solid fa-clock-rotate-left" />
                비밀번호 만료 정책
              </div>

              {/* 변경 주기 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>비밀번호 변경 주기</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={0}
                    value={expirePolicy.changeCycle}
                    onChange={e => setExpirePolicy(p => ({ ...p, changeCycle: Math.max(0, Number(e.target.value)) }))}
                  />
                  <span className={styles.unit}>일 (0 = 무제한)</span>
                </div>
              </div>

              {/* 최소 유지 기간 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>최소 비밀번호 유지 기간</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={0}
                    value={expirePolicy.minKeepDays}
                    onChange={e => setExpirePolicy(p => ({ ...p, minKeepDays: Math.max(0, Number(e.target.value)) }))}
                  />
                  <span className={styles.unit}>일</span>
                </div>
              </div>

              {/* 저장 개수 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>비밀번호 저장 개수</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={0}
                    value={expirePolicy.historyCount}
                    onChange={e => setExpirePolicy(p => ({ ...p, historyCount: Math.max(0, Number(e.target.value)) }))}
                  />
                  <span className={styles.unit}>개 (이전 비밀번호 재사용 제한)</span>
                </div>
              </div>

              {/* 만료 시 계정 잠금 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>만료 시 계정 잠금</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    <label className={styles.radioItem}>
                      <input type="radio" name="lockOnExpire" checked={expirePolicy.lockOnExpire === true}
                        onChange={() => setExpirePolicy(p => ({ ...p, lockOnExpire: true }))} /> 잠금
                    </label>
                    <label className={styles.radioItem}>
                      <input type="radio" name="lockOnExpire" checked={expirePolicy.lockOnExpire === false}
                        onChange={() => setExpirePolicy(p => ({ ...p, lockOnExpire: false }))} /> 미잠금
                    </label>
                  </div>
                </div>
              </div>

              {/* 만료 경고 알림 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>만료 경고 알림 (D-N일)</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={0}
                    value={expirePolicy.warnDays}
                    onChange={e => setExpirePolicy(p => ({ ...p, warnDays: Math.max(0, Number(e.target.value)) }))}
                  />
                  <span className={styles.unit}>일 전 경고</span>
                </div>
              </div>

              {/* 정책 위반 시 처리 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>정책 위반 시 처리</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    {VIOLATION_ACTIONS.map(va => (
                      <label key={va.value} className={styles.radioItem}>
                        <input
                          type="radio"
                          name="violationAction"
                          value={va.value}
                          checked={expirePolicy.violationAction === va.value}
                          onChange={() => setExpirePolicy(p => ({ ...p, violationAction: va.value }))}
                        />
                        {va.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSaveExpire}>
                <i className="fa-solid fa-floppy-disk" /> 수정
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
