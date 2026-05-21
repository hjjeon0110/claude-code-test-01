import { useState } from 'react'
import styles from './ScimOauth.module.css'

const INIT_SERVICES = [
  { id:'SCIM-HR',  name:'SCIM HR 서비스',  clientId:'scim_hr_client_001',  redirectUri:'https://scim.example.com/callback',     tokenEndpoint:'https://scim.example.com/oauth/token',  accessValidity:3600,  refreshValidity:86400,  jwksUri:'https://scim.example.com/.well-known/jwks.json', revokeUri:'https://scim.example.com/oauth/revoke', revokeToken:'', userScope:'openid profile email', status:'connected' },
  { id:'SCIM-ERP', name:'ERP SCIM 서비스', clientId:'scim_erp_client_002', redirectUri:'https://erp.example.com/scim/callback', tokenEndpoint:'https://erp.example.com/oauth/token',   accessValidity:7200,  refreshValidity:604800, jwksUri:'',                                               revokeUri:'',                                      revokeToken:'', userScope:'profile',             status:'disconnected' },
]

export default function SystemScimOauth() {
  const [services, setServices] = useState(INIT_SERVICES)
  const [selectedId, setSelectedId] = useState(INIT_SERVICES[0].id)

  // Detail form state (editable fields)
  const [form, setForm] = useState({
    tokenEndpoint: INIT_SERVICES[0].tokenEndpoint,
    accessValidity: INIT_SERVICES[0].accessValidity,
    refreshValidity: INIT_SERVICES[0].refreshValidity,
    jwksUri: INIT_SERVICES[0].jwksUri,
    revokeUri: INIT_SERVICES[0].revokeUri,
    revokeToken: INIT_SERVICES[0].revokeToken,
    userScope: INIT_SERVICES[0].userScope,
  })

  const [authModal,   setAuthModal]   = useState(false)
  const [secretModal, setSecretModal] = useState(false)
  const [authUser, setAuthUser] = useState('')
  const [authPw,   setAuthPw]   = useState('')
  const [secretPw,   setSecretPw]   = useState('')
  const [secretVal,  setSecretVal]  = useState(null)
  const [secretEdit, setSecretEdit] = useState('')

  const selected = services.find(s => s.id === selectedId)

  function selectService(svc) {
    setSelectedId(svc.id)
    setForm({
      tokenEndpoint: svc.tokenEndpoint,
      accessValidity: svc.accessValidity,
      refreshValidity: svc.refreshValidity,
      jwksUri: svc.jwksUri,
      revokeUri: svc.revokeUri,
      revokeToken: svc.revokeToken,
      userScope: svc.userScope,
    })
    setSecretVal(null)
  }

  function handleSave() {
    setServices(prev => prev.map(s => s.id===selectedId ? { ...s, ...form } : s))
    alert('수정되었습니다.')
  }

  function handleAuthSignIn() {
    if (!authUser || !authPw) { alert('아이디와 비밀번호를 입력해주세요.'); return }
    setAuthModal(false)
    setAuthUser(''); setAuthPw('')
    alert('OAuth2 인증이 완료되었습니다.')
  }

  function handleSecretCheck() {
    if (!secretPw) { alert('비밀번호를 입력해주세요.'); return }
    setSecretVal('cs_xK9mP2nQ8rT5vW3jB7eL4hN6pA1mD0c')
    setSecretEdit('')
  }

  function handleSecretUpdate() {
    if (!secretEdit) { alert('새 Client Secret을 입력해주세요.'); return }
    setServices(prev => prev.map(s => s.id===selectedId ? { ...s, clientSecret: secretEdit } : s))
    setSecretModal(false)
    setSecretPw(''); setSecretVal(null); setSecretEdit('')
    alert('Client Secret이 수정되었습니다.')
  }

  function handleRevokeToken() {
    if (!window.confirm('토큰을 폐기하시겠습니까?')) return
    alert('토큰이 폐기되었습니다.')
  }

  return (
    <div className={styles.page}>
      <div className={styles.contentCard}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.breadcrumb}>시스템 관리 &gt; <b>SCIM OAuth2 설정</b></div>
            <div className={styles.cardTitle}>SCIM OAuth2 설정</div>
          </div>
        </div>
        <div className={styles.body}>
          {/* Left list */}
          <div className={styles.oauthList}>
            {services.map(svc => (
              <div
                key={svc.id}
                className={`${styles.oauthItem}${selectedId===svc.id?' '+styles.oauthItemSelected:''}`}
                onClick={()=>selectService(svc)}
              >
                <div className={styles.oauthItemName}>{svc.name}</div>
                <div className={styles.oauthItemMeta}>
                  <span className={`${styles.tag} ${svc.status==='connected'?styles.tagGreen:styles.tagGray}`} style={{padding:'1px 7px',fontSize:10}}>
                    <span className={styles.dot}/>
                    {svc.status==='connected'?'연결됨':'미연결'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right detail */}
          <div className={styles.detailArea}>
            {!selected ? (
              <div className={styles.emptyDetail}>서비스를 선택하세요.</div>
            ) : (
              <>
                {/* Client 정보 섹션 */}
                <div className={styles.section}>
                  <div className={styles.sectionTitle}>Client 정보</div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Client ID</span>
                    <div className={styles.fieldInputRo}>{selected.clientId}</div>
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Client Secret</span>
                    <div className={styles.fieldInputRo}><span className={styles.secretMask}>••••••••••••••</span></div>
                    <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={()=>{ setSecretPw(''); setSecretVal(null); setSecretModal(true) }}>
                      <i className="fa-solid fa-eye"/>Client Secret 확인
                    </button>
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Redirect URI</span>
                    <div className={styles.fieldInputRo}>{selected.redirectUri}</div>
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Token Endpoint URL</span>
                    <input className={styles.fieldInput} value={form.tokenEndpoint} onChange={e=>setForm(p=>({...p,tokenEndpoint:e.target.value}))} />
                  </div>
                </div>

                {/* 토큰 설정 섹션 */}
                <div className={styles.section}>
                  <div className={styles.sectionTitle}>토큰 설정</div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Access Token Validity (초)</span>
                    <input className={styles.fieldInput} type="number" value={form.accessValidity} onChange={e=>setForm(p=>({...p,accessValidity:Number(e.target.value)}))} />
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Refresh Token Validity (초)</span>
                    <input className={styles.fieldInput} type="number" value={form.refreshValidity} onChange={e=>setForm(p=>({...p,refreshValidity:Number(e.target.value)}))} />
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>JWKS URI</span>
                    <input className={styles.fieldInput} value={form.jwksUri} onChange={e=>setForm(p=>({...p,jwksUri:e.target.value}))} placeholder="https://..." />
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Revoke URI</span>
                    <input className={styles.fieldInput} value={form.revokeUri} onChange={e=>setForm(p=>({...p,revokeUri:e.target.value}))} placeholder="https://..." />
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Revoke Token</span>
                    <input className={styles.fieldInput} value={form.revokeToken} onChange={e=>setForm(p=>({...p,revokeToken:e.target.value}))} />
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>User SCOPE</span>
                    <input className={styles.fieldInput} value={form.userScope} onChange={e=>setForm(p=>({...p,userScope:e.target.value}))} placeholder="openid profile email" />
                  </div>

                  <div className={styles.actionRow}>
                    <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleSave}><i className="fa-solid fa-floppy-disk"/>수정</button>
                    <button className={`${styles.btn} ${styles.btnGreen}`} onClick={()=>setAuthModal(true)}><i className="fa-solid fa-key"/>OAuth2 인증</button>
                    <button className={`${styles.btn} ${styles.btnRed}`} onClick={handleRevokeToken}><i className="fa-solid fa-ban"/>Revoke Token</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* OAuth2 Auth Modal */}
      {authModal && (
        <div className={styles.modalOverlay} onClick={()=>setAuthModal(false)}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-key"/>OAuth2 인증</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>아이디</span>
              <input className={styles.formInput} value={authUser} onChange={e=>setAuthUser(e.target.value)} placeholder="아이디" />
            </div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>비밀번호</span>
              <input className={styles.formInput} type="password" value={authPw} onChange={e=>setAuthPw(e.target.value)} placeholder="비밀번호" />
            </div>
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>setAuthModal(false)}>취소</button>
              <button className={`${styles.btn} ${styles.btnGreen}`} onClick={handleAuthSignIn}><i className="fa-solid fa-right-to-bracket"/>Sign In</button>
            </div>
          </div>
        </div>
      )}

      {/* Client Secret Modal */}
      {secretModal && (
        <div className={styles.modalOverlay} onClick={()=>{ setSecretModal(false); setSecretPw(''); setSecretVal(null) }}>
          <div className={styles.modalBox} onClick={e=>e.stopPropagation()}>
            <div className={styles.modalTitle}><i className="fa-solid fa-eye"/>Client Secret 확인</div>
            <div className={styles.formRow}>
              <span className={styles.formLabel}>비밀번호 확인</span>
              <input className={styles.formInput} type="password" value={secretPw} onChange={e=>setSecretPw(e.target.value)} placeholder="관리자 비밀번호" />
              <button className={`${styles.btn} ${styles.btnOutline} ${styles.btnSm}`} onClick={handleSecretCheck}>비밀번호 확인</button>
            </div>
            {secretVal && (
              <>
                <div style={{fontSize:12,color:'#606080',marginBottom:6,marginLeft:142}}>Client Secret:</div>
                <div className={styles.secretDisplay}>{secretVal}</div>
                <div className={styles.formRow} style={{marginTop:12}}>
                  <span className={styles.formLabel}>Client Secret 수정</span>
                  <input className={styles.formInput} value={secretEdit} onChange={e=>setSecretEdit(e.target.value)} placeholder="새 Client Secret 입력" />
                  <button className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`} onClick={handleSecretUpdate}>수정</button>
                </div>
              </>
            )}
            <div className={styles.modalFooter}>
              <button className={`${styles.btn} ${styles.btnOutline}`} onClick={()=>{ setSecretModal(false); setSecretPw(''); setSecretVal(null) }}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
