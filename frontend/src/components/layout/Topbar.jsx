import styles from './Topbar.module.css'

export default function Topbar({ title, subtitle }) {
  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.right}>
        <button className={styles.iconBtn} title="알림">
          <i className="fa-solid fa-bell" />
          <span className={styles.badge} />
        </button>
        <button className={styles.inviteBtn}>
          <i className="fa-solid fa-user-plus" />
          <span>초대</span>
        </button>
        <div className={styles.avatar} title="관리자">
          <span>W</span>
        </div>
      </div>
    </header>
  )
}
