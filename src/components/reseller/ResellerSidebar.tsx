// ─── components/reseller/ResellerSidebar.tsx ──────────────────────────────────
import type { FC } from "react";
import { T, F } from "../../styles/tokens";
import { useIsMobile } from "../../hooks/useMediaQuery";
import type { ResellerPageId, ResellerUser } from "../../types";

interface NavItem { id: ResellerPageId; label: string; icon: string; }
const navItems: NavItem[] = [
  { id: "dashboard",   label: "Dashboard",     icon: "⊞" },
  { id: "catalog",     label: "เลือกสินค้า",   icon: "🏪" },
  { id: "my-products", label: "สินค้าในร้าน",  icon: "📦" },
  { id: "orders",      label: "ออเดอร์",        icon: "🛒" },
  { id: "wallet",      label: "Wallet",         icon: "💰" },
];

interface ResellerSidebarProps {
  page: ResellerPageId;
  setPage: (p: ResellerPageId) => void;
  onLogout: () => void;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  user: ResellerUser;
}

export const ResellerSidebar: FC<ResellerSidebarProps> = ({ page, setPage, onLogout, collapsed, setCollapsed, user }) => {
  const isMobile = useIsMobile();

  const mobileOpen = isMobile && !collapsed;
  const desktopWidth = collapsed ? 60 : 220;

  const sidebarStyle: React.CSSProperties = isMobile
    ? {
        position: "fixed",
        top: 0,
        left: 0,
        width: 240,
        height: "100vh",
        zIndex: 1000,
        background: T.surface,
        borderRight: `1px solid ${T.border}`,
        display: "flex",
        flexDirection: "column",
        transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.25s ease",
        flexShrink: 0,
      }
    : {
        width: desktopWidth,
        minHeight: "100vh",
        background: T.surface,
        borderRight: `1px solid ${T.border}`,
        display: "flex",
        flexDirection: "column",
        transition: "width .2s",
        flexShrink: 0,
      };

  const showLabel = !collapsed || isMobile;

  return (
    <aside style={sidebarStyle}>
      <div style={{ padding: showLabel ? "16px 20px" : "16px 14px", borderBottom: `1px solid ${T.border2}`, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,#58a6ff,#bc8cff)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
          {user.name.charAt(0)}
        </div>
        {showLabel && (
          <div style={{ overflow: "hidden", flex: 1 }}>
            <div style={{ color: T.text, fontWeight: 700, fontSize: 13, ...F, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.shopName}</div>
            <div style={{ color: T.muted, fontSize: 10, ...F }}>/shop/{user.shopSlug}</div>
          </div>
        )}
        {isMobile && (
          <button onClick={() => setCollapsed(true)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 20, padding: "0 4px" }}>✕</button>
        )}
      </div>

      {!isMobile && (
        <button onClick={() => setCollapsed(c => !c)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", padding: "8px 0", textAlign: "center", fontSize: 14 }}>
          {collapsed ? "›" : "‹"}
        </button>
      )}

      <nav style={{ flex: 1, padding: 8 }}>
        {navItems.map(n => {
          const active = page === n.id;
          return (
            <button key={n.id} onClick={() => { setPage(n.id); if (isMobile) setCollapsed(true); }} title={showLabel ? undefined : n.label}
              style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: showLabel ? "10px 12px" : "10px 0", justifyContent: showLabel ? "flex-start" : "center", marginBottom: 2, borderRadius: 8, border: "none", cursor: "pointer", background: active ? "rgba(88,166,255,.15)" : "transparent", color: active ? T.accent : T.muted, ...F }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{n.icon}</span>
              {showLabel && <span style={{ fontSize: 13, fontWeight: active ? 700 : 400 }}>{n.label}</span>}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: "12px 8px", borderTop: `1px solid ${T.border2}` }}>
        <button onClick={onLogout} title={showLabel ? undefined : "ออกจากระบบ"}
          style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: showLabel ? "10px 12px" : "10px 0", justifyContent: showLabel ? "flex-start" : "center", borderRadius: 8, border: "none", cursor: "pointer", background: "transparent", color: T.muted, ...F }}>
          <span style={{ fontSize: 16 }}>⏻</span>
          {showLabel && <span style={{ fontSize: 13 }}>ออกจากระบบ</span>}
        </button>
      </div>
    </aside>
  );
};
