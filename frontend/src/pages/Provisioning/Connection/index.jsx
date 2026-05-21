import { useState } from 'react'
import styles from './Connection.module.css'

const PROV_SYSTEMS = [
  { id:'PROV-01', name:'ERP 시스템', type:'DBMS', desc:'ERP 계정 프로비저닝', status:'connected' },
  { id:'PROV-02', name:'HR 포털', type:'SCIM', desc:'HR 포털 계정 프로비저닝', status:'connected' },
  { id:'PROV-03', name:'MES 시스템', type:'DBMS', desc:'MES 계정 프로비저닝', status:'disconnected' },
]

const CONN_DATA = {
  'PROV-01': { serviceType:'JDBC', host:'192.168.1.200', port:'1521', dbName:'ERPDB', userId:'prov_user', password:'••••••••', target:'사용자', useTls:false },
  'PROV-02': { serviceType:'HTTPS', host:'hrportal.example.com', port:'443', dbName:'', userId:'scim_prov', password:'••••••••', target:'전체', useTls:true },
  'PROV-03': { serviceType:'JDBC', host:'192.168.1.210', port:'3306', dbName:'MESDB', userId:'mes_prov', password:'••••••••', target:'사용자', useTls:false },
}

export default function ProvConnection() {
  const [selectedSys, setSelectedSys] = useState('PROV-01')
  const [formMap, setFormMap] = useState({ ...CONN_DATA })
  const [showPw, setShowPw] = useState(false)
  const [testResult, setTestResult] = useState(null)

  const sys = PROV_SYSTEMS.find(s => s.id === selectedSys)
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

  const tlsEnabled = sys?.type === 'SCIM' && form.useTls

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>프로비저닝 <b>›</b> 연결 설정</div>
            <div className={styles.cardTitle}>연결 설정</div>
          </div>
        </div>

        {/* system picker */}
        <div className={styles.sysPicker}>
          <span className={styles.sysPickerLabel}>대상 시스템 선택</span>
          {PROV_SYSTEMS.map(s => (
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
          <div className={styles.pushNote}>
            <i className="fa-solid fa-circle-info" /> 프로비저닝 대상 시스템으로 IM이 계정 정보를 Push합니다.
          </div>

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
                  {sys?.type === 'SCIM' && <><option>HTTPS</option><option>HTTP</option></>}
                </select>
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>호스트/IP 주소</span>
                <input className={styles.formInput} value={form.host || ''} onChange={e => setField('host', e.target.value)} placeholder="192.168.1.200" />
              </div>
              <div className={styles.formRow}>
                <span className={styles.formLabel}>포트</span>
                <input className={styles.formInput} type="number" value={form.port || ''} onChange={e => setField('port', e.target.value)} placeholder="1521" />
              </div>
              {sys?.type === 'DBMS' && (
                <div className={styles.formRow}>
                  <span className={styles.formLabel}>데이터베이스명</span>
                  <input className={styles.formInput} value={form.dbName || ''} onChange={e => setField('dbName', e.target.value)} placeholder="ERPDB" />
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
            <button
              className={`${styles.btn} ${styles.btnOutline}`}
              onClick={handleTls}
              disabled={!tlsEnabled}
              style={!tlsEnabled ? { opacity:.4, cursor:'not-allowed' } : {}}
            >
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
