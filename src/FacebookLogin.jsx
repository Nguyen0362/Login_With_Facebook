import { useState, useEffect } from "react";

const APP_ID = "1952086629033334"; // ← thay bằng App ID thật

export default function FacebookLogin() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);

  // Load Facebook JS SDK
  useEffect(() => {
    if (window.FB) {
      setSdkReady(true);
      return;
    }

    window.fbAsyncInit = function () {
      window.FB.init({
        appId: APP_ID,
        cookie: true,
        xfbml: true,
        version: "v19.0",
      });
      setSdkReady(true);
    };

    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleLogin = () => {
    if (!sdkReady) return;
    setLoading(true);

    window.FB.login(
      (response) => {
        if (response.authResponse) {
          const { accessToken } = response.authResponse;
          // Gọi Graph API lấy thông tin user
          window.FB.api(
            "/me",
            { fields: "id,name,email,picture.width(200).height(200)", access_token: accessToken },
            (data) => {
              setUser(data);
              setLoading(false);
            }
          );
        } else {
          setLoading(false);
        }
      },
      { scope: "public_profile,email" }
    );
  };

  const handleLogout = () => {
    window.FB.logout(() => {
      setUser(null);
    });
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoWrap}>
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <rect width="36" height="36" rx="10" fill="#1877F2" />
              <path
                d="M25 18C25 14.134 21.866 11 18 11C14.134 11 11 14.134 11 18C11 21.498 13.4895 24.4289 16.7812 25.1172V20.3125H15.0469V18H16.7812V16.4297C16.7812 14.7172 17.8047 13.75 19.3672 13.75C20.1172 13.75 20.9063 13.8828 20.9063 13.8828V15.5625H20.0391C19.1836 15.5625 18.9219 16.0859 18.9219 16.625V18H20.8281L20.5234 20.3125H18.9219V25.1172C22.2105 24.4289 25 21.498 25 18Z"
                fill="white"
              />
            </svg>
          </div>
          <h1 style={styles.title}>Facebook Auth</h1>
          <p style={styles.subtitle}>Đăng nhập để xem thông tin tài khoản</p>
        </div>

        {/* Content */}
        <div style={styles.body}>
          {!user ? (
            <div style={styles.loginSection}>
              <button
                onClick={handleLogin}
                disabled={!sdkReady || loading}
                style={{
                  ...styles.loginBtn,
                  opacity: !sdkReady || loading ? 0.7 : 1,
                  cursor: !sdkReady || loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? (
                  <span style={styles.spinner} />
                ) : (
                  <svg width="20" height="20" viewBox="0 0 36 36" fill="none">
                    <path
                      d="M25 18C25 14.134 21.866 11 18 11C14.134 11 11 14.134 11 18C11 21.498 13.4895 24.4289 16.7812 25.1172V20.3125H15.0469V18H16.7812V16.4297C16.7812 14.7172 17.8047 13.75 19.3672 13.75C20.1172 13.75 20.9063 13.8828 20.9063 13.8828V15.5625H20.0391C19.1836 15.5625 18.9219 16.0859 18.9219 16.625V18H20.8281L20.5234 20.3125H18.9219V25.1172C22.2105 24.4289 25 21.498 25 18Z"
                      fill="white"
                    />
                  </svg>
                )}
                {loading ? "Đang đăng nhập..." : "Login with Facebook"}
              </button>
              {!sdkReady && (
                <p style={styles.sdkNote}>Đang tải Facebook SDK...</p>
              )}
            </div>
          ) : (
            <div style={styles.profileSection}>
              {/* Avatar */}
              <div style={styles.avatarWrap}>
                <img
                  src={user.picture?.data?.url}
                  alt={user.name}
                  style={styles.avatar}
                />
                <div style={styles.onlineDot} />
              </div>

              {/* Info */}
              <h2 style={styles.userName}>{user.name}</h2>

              <div style={styles.infoGrid}>
                <InfoRow label="Facebook ID" value={user.id} icon="🆔" />
                <InfoRow
                  label="Email"
                  value={user.email ?? "Không được cấp quyền"}
                  icon="✉️"
                />
              </div>

              {/* Raw JSON */}
              <details style={styles.details}>
                <summary style={styles.summary}>Xem JSON response</summary>
                <pre style={styles.json}>{JSON.stringify(user, null, 2)}</pre>
              </details>

              <button onClick={handleLogout} style={styles.logoutBtn}>
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon }) {
  return (
    <div style={styles.infoRow}>
      <span style={styles.infoIcon}>{icon}</span>
      <div>
        <p style={styles.infoLabel}>{label}</p>
        <p style={styles.infoValue}>{value}</p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    // background: "linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 50%, #e3edff 100%)",
    // fontFamily: "'Segoe UI', system-ui, sans-serif",
    padding: "24px",
  },
  card: {
    width: "100%",
    maxWidth: "440px",
    background: "white",
    borderRadius: "20px",
    boxShadow: "0 20px 60px rgba(24,119,242,0.12), 0 4px 16px rgba(0,0,0,0.08)",
    overflow: "hidden",
  },
  header: {
    background: "linear-gradient(135deg, #1877F2 0%, #0a5fcc 100%)",
    padding: "32px 32px 28px",
    textAlign: "center",
    color: "white",
  },
  logoWrap: {
    display: "inline-flex",
    marginBottom: "12px",
    filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.2))",
  },
  title: {
    margin: "0 0 6px",
    fontSize: "22px",
    fontWeight: 700,
    letterSpacing: "-0.3px",
  },
  subtitle: {
    margin: 0,
    fontSize: "13px",
    opacity: 0.85,
    fontWeight: 400,
  },
  body: {
    padding: "32px",
  },
  loginSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  loginBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    width: "100%",
    padding: "14px",
    background: "#1877F2",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 600,
    transition: "background 0.2s, transform 0.1s",
  },
  spinner: {
    display: "inline-block",
    width: "18px",
    height: "18px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid white",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  sdkNote: {
    textAlign: "center",
    fontSize: "12px",
    color: "#9ca3af",
    margin: 0,
  },
  profileSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  avatarWrap: {
    position: "relative",
    display: "inline-block",
  },
  avatar: {
    width: "96px",
    height: "96px",
    borderRadius: "50%",
    border: "3px solid #1877F2",
    objectFit: "cover",
  },
  onlineDot: {
    position: "absolute",
    bottom: "4px",
    right: "4px",
    width: "16px",
    height: "16px",
    background: "#22c55e",
    borderRadius: "50%",
    border: "2px solid white",
  },
  userName: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 700,
    color: "#111827",
    letterSpacing: "-0.3px",
  },
  infoGrid: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#f8faff",
    border: "1px solid #dce8ff",
    borderRadius: "10px",
    padding: "12px 14px",
  },
  infoIcon: {
    fontSize: "20px",
    flexShrink: 0,
  },
  infoLabel: {
    margin: "0 0 2px",
    fontSize: "11px",
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  infoValue: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 500,
    color: "#111827",
    wordBreak: "break-all",
  },
  details: {
    width: "100%",
  },
  summary: {
    fontSize: "13px",
    color: "#1877F2",
    cursor: "pointer",
    fontWeight: 500,
    padding: "4px 0",
  },
  json: {
    background: "#0d1117",
    color: "#79c0ff",
    borderRadius: "8px",
    padding: "14px",
    fontSize: "11px",
    overflowX: "auto",
    marginTop: "8px",
    lineHeight: 1.6,
  },
  logoutBtn: {
    width: "100%",
    padding: "12px",
    background: "white",
    color: "#dc2626",
    border: "1.5px solid #fecaca",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
};