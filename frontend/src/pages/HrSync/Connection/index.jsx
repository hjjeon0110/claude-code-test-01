import { useState } from 'react'
import styles from './Connection.module.css'

const HR_SYSTEMS = [
  { id:'HR-01', name:'SAP HR', type:'DBMS', desc:'SAP 인사 시스템 (DBMS)', status:'connected' },
  { id:'HR-02', name:'AD 동기화', type:'MS-AD', desc:'Active Directory 동기화', status:'connected' },
  { id:'HR-03', name:'SCIM HR', type:'SCIM', desc:'SCIM 방식 HR', status:'disconnected' },
]

const CONN_DATA = {
  'HR-01': { serviceType:'JDBC', host:'192.168.1.100', port:'1521', dbName:'HRDB', domain:'', userId:'hr_user', password:'••••••••', target:'전체', useTls:false },
  'HR-02': { serviceType:'LDAP', host:'ad.example.com', port:'389', dbName:'', domain:'example.com', userId:'ad_admin', password:'••••••••', target:'사용자', useTls:true },
  'HR-03': { serviceType:'HTTPS', host:'scim.example.com', port:'443', dbName:'', domain:'', userId:'scim_client', password:'••••••••', target:'전체', useTls:true },
}

export default function HrConnection() {
  const [selectedSys, setSelectedSys] = useState('HR-01')
  const [formMap, setFormMap] = useState({ ...CONN_DATA })
  const [showPw, setShowPw] = useState(false)
  const [testResult, setTestResult] = useState(null)

  const sys = HR_SYSTEMS.find(s => s.id === selectedSys)
  const form = formMap[selectedSys] || {}

  function setField(key, val) {
    setFormMap(prev => ({ ...prev, [selectedSys]: { ...prev[selectedSys], [key]: val } }))
    setTestResult(null)
  }

  function handleTest() {
    const ok = form.host && form.port
    setTestResult(ok
      ? { ok:true, msg:`${form.host}:${form.port} 접속 성공` }
      : { ok:false, msg:'호스트 또는 포트가 입력되지 않았습니다.' }
    )
  }

  function handleSave() {
    alert('연결 설정이 저장되었습니다.')
  }

  function handleTls() {
    alert('TLS 인증서가 저장되었습니다.')
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>HR 동기화 <b>›</b> 연결 설정</div>
            <div className={styles.cardTitle}>연결 설정</div>
          </div>
        </div>

        {/* system picker */}
        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>HR 시스템 선택</span>
          {HR_SYSTEMS.map(s => (
            <div
              key={s.id}
              className={`${styles.sysCard} ${selectedSys === s.id ? styles.sysCardSelected : ''}`}
              onClick={() => { setSelectedSys(s.id); setTestResult(null); setShowPw(false) }}
            >
              <span className={`${styles.statusDot} ${s.status === 'connected' ? styles.dotGreen : styles.dotGray}`} />
              {s.name}
              <span className={styles.sysTypeBadge}>{s.type}</span>
            </div>
          ))}
        </div>

        <div className={styles.cardBody}>
          {/* 시스템 정보 */}
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>
              <i className="fa-solid fa-circle-info" /> 시스템 정보
            </div>
            <div className={styles.formGrid}>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>시스템 ID</span>
                <input className={styles.formInputReadonly} value={sys?.id || ''} readOnly />
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>시스템명</span>
                <input className={styles.formInputReadonly} value={sys?.name || ''} readOnly />
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>플러그인 유형</span>
                <input className={styles.formInputReadonly} value={sys?.type || ''} readOnly />
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>설명</span>
                <input className={styles.formInputReadonly} value={sys?.desc || ''} readOnly />
              </div>
            </div>
          </div>

          {/* 연결 설정 */}
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>
              <i className="fa-solid fa-plug" /> 연결 설정
            </div>
            <div className={styles.formGrid}>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>서비스 타입</span>
                <select className={styles.formSelect} value={form.serviceType || ''} onChange={e => setField('serviceType', e.target.value)}>
                  {sys?.type === 'DBMS' && <><option>JDBC</option><option>JNDI</option></>}
                  {sys?.type === 'MS-AD' && <><option>LDAP</option><option>LDAPS</option></>}
                  {sys?.type === 'SCIM' && <><option>HTTPS</option><option>HTTP</option></>}
                </select>
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>호스트/IP 주소</span>
                <input className={styles.formInput} value={form.host || ''} onChange={e => setField('host', e.target.value)} placeholder="192.168.1.100" />
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>포트</span>
                <input className={styles.formInput} type="number" value={form.port || ''} onChange={e => setField('port', e.target.value)} placeholder="1521" />
              </div>
              {sys?.type === 'DBMS' && (
                <div className={styles.formRow}>
                  <span className={styles.formLabel}>데이터베이스명</span>
                  <input className={styles.formInput} value={form.dbName || ''} onChange={e => setField('dbName', e.target.value)} placeholder="HRDB" />
                </div>
              )}
              {sys?.type === 'MS-AD' && (
                <div className={styles.formRow}>
                  <span className={styles.formLabel}>도메인명</span>
                  <input className={styles.formInput} value={form.domain || ''} onChange={e => setField('domain', e.target.value)} placeholder="example.com" />
                </div>
              )}
              <div className={styles.formRow}>
                <span className={styles.formLabel}>사용자 ID</span>
                <input className={styles.formInput} value={form.userId || ''} onChange={e => setField('userId', e.target.value)} />
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>비밀번호</span>
                <div className={styles.formPassword}>
                  <input type={showPw ? 'text' : 'password'} value={form.password || ''} onChange={e => setField('password', e.target.value)} />
                  <button className={styles.pwToggle} onClick={() => setShowPw(p => !p)}>
                    <i className={`fa-solid ${showPw ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </button>
                </div>
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>대상구분</span>
                <select className={styles.formSelect} value={form.target || ''} onChange={e => setField('target', e.target.value)}>
                  <option>사용자</option>
                  <option>조직·부서</option>
                  <option>전체</option>
                </select>
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>SSL/TLS 사용</span>
                <label className={styles.toggle}>
                  <input type="checkbox" checked={!!form.useTls} onChange={e => setField('useTls', e.target.checked)} />
                  <span className={styles.toggleSlider} />
                </label>
              </div>
            </div>
          </div>

          {/* action */}
          <div className={styles.actionRow}>
            <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleTest}>
              <i className="fa-solid fa-plug" /> 접속 테스트
            </button>
            <button className={`${styles.btn} ${styles.btnOutline}`} onClick={handleTls}>
              <i className="fa-solid fa-certificate" /> TLS 인증서 저장
            </button>
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave}>
              <i className="fa-solid fa-floppy-disk" /> 저장
            </button>
          </div>
          {testResult && (
            <div className={testResult.ok ? styles.testOk : styles.testFail}>
              <i className={`fa-solid ${testResult.ok ? 'fa-circle-check' : 'fa-circle-xmark'}`} />
              {testResult.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
