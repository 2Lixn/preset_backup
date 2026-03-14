// ─── App.tsx ──────────────────────────────────────────────────────────────────
// Login หน้าเดียว → ตรวจ role → redirect ไปหน้าของตัวเอง
//
// Flow:
//   /login (default)
//     ├── role = "admin"    → AdminApp
//     └── role = "reseller"
//           ├── approved    → ResellerApp   (BR-15)
//           ├── pending     → แสดง error    (BR-16)
//           └── rejected    → แสดง error    (BR-17)
//
// URL จำลอง:
//   /login              → LoginPage
//   /register           → RegisterPage
//   /admin/dashboard    → AdminApp
//   /reseller/dashboard → ResellerApp

import { useState } from "react";
import type { KeyboardEvent } from "react";

// ── Admin pages ──
import { AdminSidebar }          from "./components/admin/AdminSidebar";
import { AdminTopbar }           from "./components/admin/AdminTopbar";
import { DashboardPage  as AdminDashboard }  from "./pages/admin/DashboardPage";
import { ProductsPage   as AdminProducts }   from "./pages/admin/ProductsPage";
import { ResellersPage  as AdminResellers }  from "./pages/admin/ResellersPage";
import { OrdersPage     as AdminOrders }     from "./pages/admin/OrdersPage";

// ── Reseller pages ──
import { ResellerSidebar }       from "./components/reseller/ResellerSidebar";
import { ResellerTopbar }        from "./components/reseller/ResellerTopbar";
import { RegisterPage }          from "./pages/reseller/RegisterPage";
import { RegisterSuccessPage }   from "./pages/reseller/RegisterSuccessPage";
import { DashboardPage  as ResellerDashboard }  from "./pages/reseller/DashboardPage";
import { CatalogPage }           from "./pages/reseller/CatalogPage";
import { MyProductsPage }        from "./pages/reseller/MyProductsPage";
import { OrdersPage     as ResellerOrders }  from "./pages/reseller/OrdersPage";
import { WalletPage }            from "./pages/reseller/WalletPage";

// ── Shared ──
import { Alert }        from "./components/Alert";
import { initProducts, initResellers, initShopProducts, initOrders, initWalletEntries } from "./data/mockData";
import { T, F }         from "./styles/tokens";
import type {
  AdminUser, ResellerUser, AdminPageId, ResellerPageId,
  Product, ShopProduct, Order, WalletEntry, AlertType,
} from "./types";

// ════════════════════════════════════════════════════════════
//  UNIFIED LOGIN PAGE
// ════════════════════════════════════════════════════════════
// รองรับทั้ง admin และ reseller จากหน้าเดียวกัน
// ตรวจ role หลัง login → redirect ไปหน้าของตัวเอง
const ADMIN_CREDS = { email: "admin@rms.com", password: "admin123" };

type AppView = "login" | "register" | "register-success";

const UnifiedLoginPage = ({
  onLoginAdmin,
  onLoginReseller,
  onGoRegister,
  resellers,
}: {
  onLoginAdmin:    (u: AdminUser)    => void;
  onLoginReseller: (u: ResellerUser) => void;
  onGoRegister:    () => void;
  resellers:       ResellerUser[];
}) => {
  const [email,     setEmail]     = useState("");
  const [pass,      setPass]      = useState("");
  const [loading,   setLoading]   = useState(false);
  const [showPw,    setShowPw]    = useState(false);
  const [error,     setError]     = useState("");
  const [statusMsg, setStatusMsg] = useState<{ type: AlertType; msg: string } | null>(null);

  const submit = () => {
    setError(""); setStatusMsg(null);
    if (!email || !pass) { setError("กรุณากรอกอีเมลและรหัสผ่าน"); return; }
    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      // ── ตรวจ Admin ก่อน ──
      if (email === ADMIN_CREDS.email && pass === ADMIN_CREDS.password) {
        onLoginAdmin({ email, role: "admin" });  // BR-01
        return;
      }

      // ── ตรวจ Reseller ──
      const reseller = resellers.find(r => r.email === email && r.password === pass);
      if (!reseller) { setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง"); return; }  // BR-18

      if (reseller.status === "approved") { onLoginReseller(reseller); return; }  // BR-15
      if (reseller.status === "pending")  { setStatusMsg({ type: "warning", msg: "บัญชีรออนุมัติ — กรุณารอการติดต่อจาก Admin (BR-16)" }); return; } // BR-16
      if (reseller.status === "rejected") { setStatusMsg({ type: "error",   msg: "บัญชีนี้ไม่ได้รับการอนุมัติ — กรุณาติดต่อ Admin (BR-17)" }); return; } // BR-17
    }, 600);
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ position: "fixed", inset: 0, backgroundImage: "linear-gradient(rgba(88,166,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(88,166,255,.04) 1px,transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />

      <div style={{ width: 400, position: "relative", zIndex: 1 }}>
        <div style={{ background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`, boxShadow: "0 24px 64px rgba(0,0,0,.5)", overflow: "hidden" }}>
          <div style={{ height: 3, background: `linear-gradient(90deg,${T.accent},${T.purple},transparent)` }} />
          <div style={{ padding: "32px 32px 28px" }}>

            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🛡️</div>
              <h1 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: "0 0 4px", ...F }}>RMS — เข้าสู่ระบบ</h1>
              <p style={{ color: T.muted, fontSize: 13, margin: 0, ...F }}>
                URL: <span style={{ color: T.accent }}>/login</span>
              </p>
            </div>

            {/* Role hint */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
              <div style={{ background: "rgba(88,166,255,.06)", border: `1px solid rgba(88,166,255,.2)`, borderRadius: 8, padding: "8px 12px", fontSize: 11, color: T.muted, ...F }}>
                <div style={{ color: T.accent, fontWeight: 700, marginBottom: 2 }}>🛡️ Admin</div>
                เข้าหน้า /admin/dashboard
              </div>
              <div style={{ background: "rgba(188,140,255,.06)", border: `1px solid rgba(188,140,255,.2)`, borderRadius: 8, padding: "8px 12px", fontSize: 11, color: T.muted, ...F }}>
                <div style={{ color: T.purple, fontWeight: 700, marginBottom: 2 }}>🏪 Reseller</div>
                เข้าหน้า /reseller/dashboard
              </div>
            </div>

            {error     && <Alert type="error"          message={error}          onClose={() => setError("")} />}
            {statusMsg && <Alert type={statusMsg.type} message={statusMsg.msg}  onClose={() => setStatusMsg(null)} />}

            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6, ...F }}>Email</label>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && submit()}
                placeholder="กรอก Email ของคุณ"
                style={{ width: "100%", padding: "10px 13px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14, ...F, boxSizing: "border-box", outline: "none" }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6, ...F }}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPw ? "text" : "password"} value={pass}
                  onChange={e => setPass(e.target.value)}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && submit()}
                  placeholder="••••••••"
                  style={{ width: "100%", padding: "10px 40px 10px 13px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14, ...F, boxSizing: "border-box", outline: "none" }}
                />
                <button onClick={() => setShowPw(s => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 14, padding: 0 }}>
                  {showPw ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={submit} disabled={loading}
              style={{ width: "100%", padding: 11, background: loading ? "rgba(88,166,255,.3)" : T.accent, border: "none", borderRadius: 9, color: loading ? T.muted : "#0d1117", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", ...F }}
            >
              {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ →"}
            </button>
          </div>
        </div>

        {/* Demo credentials */}
        <div style={{ marginTop: 12, padding: "12px 16px", background: "rgba(255,255,255,.02)", border: `1px solid ${T.border2}`, borderRadius: 8 }}>
          <p style={{ color: T.dim, fontSize: 11, margin: "0 0 6px", fontWeight: 700, ...F }}>Demo accounts:</p>
          <p style={{ color: T.muted, fontSize: 11, margin: "0 0 3px", ...F }}>🛡️ admin@rms.com / admin123</p>
          <p style={{ color: T.muted, fontSize: 11, margin: "0 0 3px", ...F }}>✅ malee@email.com / password123 (reseller approved)</p>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, ...F }}>⏳ somchai@email.com / password123 (reseller pending)</p>
        </div>

        {/* Register link */}
        <p style={{ textAlign: "center", color: T.muted, fontSize: 13, marginTop: 14, ...F }}>
          สมัครเป็นตัวแทน?{" "}
          <button onClick={onGoRegister} style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontSize: 13, padding: 0, ...F }}>
            สมัครสมาชิก
          </button>
        </p>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  APP ROOT
// ════════════════════════════════════════════════════════════
export default function App() {
  // ── Auth state ──
  const [adminUser,    setAdminUser]    = useState<AdminUser    | null>(null);
  const [resellerUser, setResellerUser] = useState<ResellerUser | null>(null);
  const [view,         setView]         = useState<AppView>("login");

  // ── Admin layout state ──
  const [adminPage,      setAdminPage]      = useState<AdminPageId>("dashboard");
  const [adminCollapsed, setAdminCollapsed] = useState(false);

  // ── Reseller layout state ──
  const [resellerPage,      setResellerPage]      = useState<ResellerPageId>("dashboard");
  const [resellerCollapsed, setResellerCollapsed] = useState(false);

  // ── Shared data ──
  const [resellers,     setResellers]     = useState<ResellerUser[]>(initResellers);
  const [products,      setProducts]      = useState<Product[]>(initProducts);
  const [shopProducts,  setShopProducts]  = useState<ShopProduct[]>(initShopProducts);
  const [orders,        setOrders]        = useState<Order[]>(initOrders);
  const [walletEntries] = useState<WalletEntry[]>(initWalletEntries);

  // ── Handlers ──
  const handleLoginAdmin = (u: AdminUser) => {
    setAdminUser(u);
    setAdminPage("dashboard");
  };

  const handleLoginReseller = (u: ResellerUser) => {
    setResellerUser(u);
    setResellerPage("dashboard");
  };

  const handleLogout = () => {
    setAdminUser(null);
    setResellerUser(null);
    setView("login");
  };

  const handleRegister = (u: ResellerUser) => {
    setResellers(rs => [...rs, u]);
    setView("register-success");
  };

  const handleAddToShop = (p: Product, price: number) => {
    setShopProducts(ps => [...ps, {
      id: Date.now(), productId: p.id, shopId: resellerUser!.id,
      name: p.name, imagePreview: p.imagePreview, description: p.description,
      cost: p.cost, minPrice: p.minPrice, stock: p.stock, sellingPrice: price,
    }]);
  };

  const handleUpdatePrice = (sp: ShopProduct, price: number) =>
    setShopProducts(ps => ps.map(x => x.id === sp.id ? { ...x, sellingPrice: price } : x));

  const handleRemoveFromShop = (id: number) =>
    setShopProducts(ps => ps.filter(x => x.id !== id));

  const myShopProducts  = shopProducts.filter(sp => sp.shopId === resellerUser?.id);
  const myWalletEntries = walletEntries.filter(w =>
    orders.filter(o => o.resellerId === resellerUser?.id).some(o => o.id === w.orderId)
  );

  // ════════════════════════════════════════════════════════════
  //  ROUTING
  // ════════════════════════════════════════════════════════════

  // ── Register flow ──
  if (view === "register") {
    return <RegisterPage onRegister={handleRegister} onGoLogin={() => setView("login")} existingResellers={resellers} />;
  }
  if (view === "register-success") {
    return <RegisterSuccessPage onGoLogin={() => setView("login")} />;
  }

  // ── Admin panel ──
  if (adminUser) {
    const pendingCount = resellers.filter(r => r.status === "pending").length;
    return (
      <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <AdminSidebar
          page={adminPage} setPage={setAdminPage}
          onLogout={handleLogout}
          collapsed={adminCollapsed} setCollapsed={setAdminCollapsed}
          pendingCount={pendingCount}
        />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <AdminTopbar page={adminPage} onToggle={() => setAdminCollapsed(c => !c)} />
          <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>
            {adminPage === "dashboard" && <AdminDashboard products={products} resellers={resellers} orders={orders} />}
            {adminPage === "products"  && <AdminProducts  products={products} setProducts={setProducts} orders={orders} />}
            {adminPage === "resellers" && <AdminResellers resellers={resellers} setResellers={setResellers} />}
            {adminPage === "orders"    && <AdminOrders    orders={orders} setOrders={setOrders} />}
          </main>
        </div>
      </div>
    );
  }

  // ── Reseller panel ──
  if (resellerUser) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <ResellerSidebar
          page={resellerPage} setPage={setResellerPage}
          onLogout={handleLogout}
          collapsed={resellerCollapsed} setCollapsed={setResellerCollapsed}
          user={resellerUser}
        />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <ResellerTopbar page={resellerPage} onToggle={() => setResellerCollapsed(c => !c)} user={resellerUser} />
          <main style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>
            {resellerPage === "dashboard"   && <ResellerDashboard user={resellerUser} shopProducts={myShopProducts} orders={orders} walletEntries={myWalletEntries} />}
            {resellerPage === "catalog"     && <CatalogPage       user={resellerUser} products={products} shopProducts={myShopProducts} onAddToShop={handleAddToShop} onUpdatePrice={handleUpdatePrice} />}
            {resellerPage === "my-products" && <MyProductsPage    shopProducts={myShopProducts} onRemove={handleRemoveFromShop} onUpdatePrice={handleUpdatePrice} />}
            {resellerPage === "orders"      && <ResellerOrders    user={resellerUser} orders={orders} />}
            {resellerPage === "wallet"      && <WalletPage        walletEntries={myWalletEntries} />}
          </main>
        </div>
      </div>
    );
  }

  // ── Login (default) ──
  return (
    <UnifiedLoginPage
      onLoginAdmin={handleLoginAdmin}
      onLoginReseller={handleLoginReseller}
      onGoRegister={() => setView("register")}
      resellers={resellers}
    />
  );
}
