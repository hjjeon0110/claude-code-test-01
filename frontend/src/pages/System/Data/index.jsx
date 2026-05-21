import { useState } from 'react'
import styles from './Data.module.css'

const MOCK_RESULT = `{
  "status": "success",
  "count": 3,
  "data": [
    { "USER_ID": "jmbyun", "USER_NM": "변병윤", "DEPT_CD": "DEV" },
    { "USER_ID": "ykim",   "USER_NM": "김영수", "DEPT_CD": "INFRA" },
    { "USER_ID": "btkim",  "USER_NM": "김병태", "DEPT_CD": "DEV" }
  ]
}`

const SYS_TREE = {
  'HR 동기화': ['SAP HR', 'AD 동기화', 'SCIM HR'],
  '프로비저닝': ['ERP 시스템', 'HR 포털', 'MES 시스템'],
}

export default function SystemData() {
  const [selectedSys, setSelectedSys] = useState(null)
  const [method,   setMethod]   = useState('GET')
  const [url,      setUrl]      = useState('')
  const [query,    setQuery]    = useState('')
  const [result,   setResult]   = useState(null)

  function handleSubmit() {
    if (!selectedSys) { alert('시스템을 선택해주세요.'); return }
    setResult(MOCK_RESULT)
  }

  function handleCopy() {
    if (!result) return
    navigator.clipboard.writeText(result).then(() => alert('복사되었습니다.'))
  }

  function handleClear() {
    setResult(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>시스템 데이터 조회</b></div>
            <div className={styles.cardTitle}>시스템 데이터 조회</div>
          </div>
        </div>
        <div className={styles.body}>
          {/* Left tree */}
          <div className={styles.sysTree}>
            {Object.entries(SYS_TREE).map(([section, items]) => (
              <div key={section} className={styles.treeSection}>
                <div className={styles.treeSectionHead}>{section}</div>
                {items.map(item => (
                  <div
                    key={item}
                    className={`${styles.treeItem}${selectedSys===item?' '+styles.treeItemActive:''}`}
                    onClick={()=>{ setSelectedSys(item); setResult(null) }}
                  >
                    <i className="fa-solid fa-server" style={{marginRight:6,fontSize:10}} />
                    {item}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Right area */}
          <div className={styles.rightArea}>
            {!selectedSys ? (
              <div className={styles.noSelect}>
                <i className="fa-solid fa-arrow-left" style={{marginRight:6}}/>
                좌측에서 시스템을 선택하세요.
              </div>
            ) : (
              <div className={styles.querySection}>
                {/* Method + URL */}
                <div className={styles.queryRow}>
                  <select className={styles.methodSelect} value={method} onChange={e=>setMethod(e.target.value)}>
                    <option>GET</option>
                    <option>POST</option>
                    <option>PUT</option>
                  </select>
                  <input
                    className={styles.urlInput}
                    value={url}
                    onChange={e=>setUrl(e.target.value)}
                    placeholder={`https://agent.${selectedSys.toLowerCase().replace(/ /g,'-')}.internal/api/query`}
                  />
                  <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSubmit}>
                    <i className="fa-solid fa-paper-plane"/>Submit
                  </button>
                </div>

                <div className={styles.divider}/>

                {/* Query */}
                <textarea
                  className={styles.queryInput}
                  rows={4}
                  value={query}
                  onChange={e=>setQuery(e.target.value)}
                  placeholder="SELECT * FROM users WHERE dept_cd = 'DEV'"
                />

                <div className={styles.divider}/>

                {/* Result */}
                <div>
                  <div className={styles.resultHead}>
                    <span className={styles.resultLabel}>Result Output</span>
                    <div className={styles.resultActions}>
                      <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={handleCopy}>
                        <i className="fa-solid fa-copy"/>Copy
                      </button>
                      <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={handleClear}>
                        <i className="fa-solid fa-xmark"/>Clear
                      </button>
                    </div>
                  </div>
                  <div className={styles.resultBox}>
                    {result
                      ? result
                      : <span className={styles.emptyResult}>결과가 여기에 표시됩니다.</span>
                    }
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
