import { useState } from 'react'
import styles from './IdPolicy.module.css'

const CHAR_TYPES = [
  { value: 'alpha',        label: '영문자' },
  { value: 'numeric',      label: '숫자' },
  { value: 'alphanumeric', label: '영문자, 숫자' },
  { value: 'all',          label: '영문자, 숫자, 특수문자' },
]

const FIRST_CHARS = [
  { value: 'alpha',   label: '영문자' },
  { value: 'numeric', label: '숫자' },
  { value: 'none',    label: '제약없음' },
]

function charTypeLabel(v) {
  return CHAR_TYPES.find(c => c.value === v)?.label ?? v
}

function firstCharLabel(v) {
  return FIRST_CHARS.find(c => c.value === v)?.label ?? v
}

export default function IdPolicy() {
  const [policy, setPolicy] = useState({
    minLen: 4,
    maxLen: 20,
    charType: 'alphanumeric',
    firstChar: 'alpha',
    applyAdmin: true,
  })

  function handleSave() {
    alert('정책이 저장되었습니다.')
  }

  const previews = [
    `아이디는 최소 ${policy.minLen}자, 최대 ${policy.maxLen}자 사용 가능합니다.`,
    (() => {
      const map = {
        alpha: '영문자만 사용할 수 있습니다.',
        numeric: '숫자만 사용할 수 있습니다.',
        alphanumeric: '영문자와 숫자 조합만 사용할 수 있습니다.',
        all: '영문자, 숫자, 특수문자 조합을 사용할 수 있습니다.',
      }
      return map[policy.charType] ?? ''
    })(),
    (() => {
      const map = {
        alpha: '첫 번째 문자는 영문자여야 합니다.',
        numeric: '첫 번째 문자는 숫자여야 합니다.',
        none: '첫 번째 문자에 제약이 없습니다.',
      }
      return map[policy.firstChar] ?? ''
    })(),
    policy.applyAdmin ? '관리자 계정에도 동일한 정책이 적용됩니다.' : null,
  ].filter(Boolean)

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>

        {/* 헤더 */}
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>계정 관리 <b>›</b> 계정 정책 <b>›</b> 계정 ID 정책</div>
            <div className={styles.cardTitle}>계정 ID 정책</div>
          </div>
        </div>

        <div className={styles.cardBody}>

          <div className={styles.policyCard}>

            {/* 정책 설정 섹션 */}
            <div className={styles.formSection}>
              <div className={styles.sectionTitle}>
                <i className="fa-solid fa-shield-halved" />
                정책 설정
              </div>

              {/* 최소 길이 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>최소 길이</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={1}
                    max={policy.maxLen}
                    value={policy.minLen}
                    onChange={e => setPolicy(p => ({ ...p, minLen: Math.max(1, Math.min(p.maxLen, Number(e.target.value))) }))}
                  />
                  <span className={styles.unit}>자 이상</span>
                </div>
              </div>

              {/* 최대 길이 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>최대 길이</div>
                <div className={styles.formControl}>
                  <input
                    className={styles.numInput}
                    type="number"
                    min={policy.minLen}
                    max={64}
                    value={policy.maxLen}
                    onChange={e => setPolicy(p => ({ ...p, maxLen: Math.max(p.minLen, Math.min(64, Number(e.target.value))) }))}
                  />
                  <span className={styles.unit}>자 이하</span>
                </div>
              </div>

              {/* 자료형 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>자료형</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    {CHAR_TYPES.map(ct => (
                      <label key={ct.value} className={styles.radioItem}>
                        <input
                          type="radio"
                          name="charType"
                          value={ct.value}
                          checked={policy.charType === ct.value}
                          onChange={() => setPolicy(p => ({ ...p, charType: ct.value }))}
                        />
                        {ct.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* 첫 번째 문자 설정 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>첫 번째 문자 설정</div>
                <div className={styles.formControl}>
                  <div className={styles.radioGroup}>
                    {FIRST_CHARS.map(fc => (
                      <label key={fc.value} className={styles.radioItem}>
                        <input
                          type="radio"
                          name="firstChar"
                          value={fc.value}
                          checked={policy.firstChar === fc.value}
                          onChange={() => setPolicy(p => ({ ...p, firstChar: fc.value }))}
                        />
                        {fc.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* 관리자 계정 정책 동일 적용 */}
              <div className={styles.formRow}>
                <div className={styles.formLabel}>관리자 계정 정책 동일 적용</div>
                <div className={styles.formControl}>
                  <label className={styles.radioItem}>
                    <input
                      type="checkbox"
                      checked={policy.applyAdmin}
                      onChange={e => setPolicy(p => ({ ...p, applyAdmin: e.target.checked }))}
                    />
                    사용
                  </label>
                </div>
              </div>
            </div>

            {/* 미리보기 */}
            <div className={styles.formSection}>
              <div className={styles.sectionTitle}>
                <i className="fa-solid fa-eye" />
                현재 정책 미리보기
              </div>
              <div className={styles.previewBox}>
                <div className={styles.previewTitle}>적용 규칙</div>
                {previews.map((text, i) => (
                  <div key={i} className={styles.previewItem}>
                    <i className={`fa-solid fa-circle-check ${styles.previewIcon}`} />
                    {text}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* 저장 버튼 */}
          <div className={styles.footerRow}>
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave}>
              <i className="fa-solid fa-floppy-disk" /> 수정
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
