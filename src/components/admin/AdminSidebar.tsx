// ─── components/admin/AdminSidebar.tsx ────────────────────────────────────────
import type { FC } from "react";
import { T, F } from "../../styles/tokens";
import { useIsMobile } from "../../hooks/useMediaQuery";
import type { AdminPageId } from "../../types";

interface NavItem { id: AdminPageId; label: string; icon: string; }

const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard",     icon: "⊞" },
  { id: "products",  label: "จัดการสินค้า",  icon: "📦" },
  { id: "resellers", label: "จัดการตัวแทน",  icon: "👥" },
  { id: "orders",    label: "จัดการออเดอร์", icon: "🛒" },
];

interface AdminSidebarProps {
  page: AdminPageId;
  setPage: (p: AdminPageId) => void;
  onLogout: () => void;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  pendingCount: number;
}

export const AdminSidebar: FC<AdminSidebarProps> = ({ page, setPage, onLogout, collapsed, setCollapsed, pendingCount }) => {
  const isMobile = useIsMobile();

  // On mobile: sidebar is an overlay drawer (open = !collapsed)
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

  return (
    <aside style={sidebarStyle}>
      <div style={{ padding: (!isMobile && collapsed) ? "18px 14px" : "18px 20px", borderBottom: `1px solid ${T.border2}`, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 22, flexShrink: 0 }}>🛡️</span>
        {(!collapsed || isMobile) && (
          <div>
            <div style={{ color: T.text, fontWeight: 700, fontSize: 15, ...F }}>RMS Admin</div>
            <div style={{ color: T.muted, fontSize: 10, ...F }}>TOR-RMS-2026-001</div>
          </div>
        )}
        {isMobile && (
          <button onClick={() => setCollapsed(true)} style={{ marginLeft: "auto", background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 20, padding: "0 4px" }}>✕</button>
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
          const badge = n.id === "resellers" && pendingCount > 0;
          const showLabel = !collapsed || isMobile;
          return (
            <button
              key={n.id}
              onClick={() => { setPage(n.id); if (isMobile) setCollapsed(true); }}
              title={(!showLabel) ? n.label : undefined}
              style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: showLabel ? "10px 12px" : "10px 0", justifyContent: showLabel ? "flex-start" : "center", marginBottom: 2, borderRadius: 8, border: "none", cursor: "pointer", background: active ? "rgba(88,166,255,.15)" : "transparent", color: active ? T.accent : T.muted, position: "relative", ...F }}
            >
              <span style={{ fontSize: 16, flexShrink: 0 }}>{n.icon}</span>
              {showLabel && <span style={{ fontSize: 13, fontWeight: active ? 700 : 400 }}>{n.label}</span>}
              {badge && showLabel && <span style={{ background: T.red, color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: 700, padding: "1px 6px", marginLeft: "auto" }}>{pendingCount}</span>}
              {badge && !showLabel && <span style={{ position: "absolute", top: 4, right: 4, background: T.red, borderRadius: "50%", width: 8, height: 8 }} />}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: "12px 8px", borderTop: `1px solid ${T.border2}` }}>
        <button onClick={onLogout} title={(!collapsed && !isMobile) ? undefined : "ออกจากระบบ"}
          style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: (!collapsed || isMobile) ? "10px 12px" : "10px 0", justifyContent: (!collapsed || isMobile) ? "flex-start" : "center", borderRadius: 8, border: "none", cursor: "pointer", background: "transparent", color: T.muted, ...F }}>
          <span style={{ fontSize: 16 }}>⏻</span>
          {(!collapsed || isMobile) && <span style={{ fontSize: 13 }}>ออกจากระบบ</span>}
        </button>
      </div>
    </aside>
  );
};
