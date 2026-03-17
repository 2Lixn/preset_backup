import { useState, useEffect, createContext, useContext } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";

import { AdminSidebar }    from "./components/admin/AdminSidebar";
import { AdminTopbar }     from "./components/admin/AdminTopbar";
import { ResellerSidebar } from "./components/reseller/ResellerSidebar";
import { ResellerTopbar }  from "./components/reseller/ResellerTopbar";

import { DashboardPage  as AdminDashboard }  from "./pages/admin/DashboardPage";
import { ProductsPage   as AdminProducts }   from "./pages/admin/ProductsPage";
import { ResellersPage  as AdminResellers }  from "./pages/admin/ResellersPage";
import { OrdersPage     as AdminOrders }     from "./pages/admin/OrdersPage";

import { RegisterPage }                        from "./pages/reseller/RegisterPage";
import { RegisterSuccessPage }                 from "./pages/reseller/RegisterSuccessPage";
import { DashboardPage  as ResellerDashboard } from "./pages/reseller/DashboardPage";
import { CatalogPage }                         from "./pages/reseller/CatalogPage";
import { MyProductsPage }                      from "./pages/reseller/MyProductsPage";
import { OrdersPage     as ResellerOrders }    from "./pages/reseller/OrdersPage";
import { WalletPage }                          from "./pages/reseller/WalletPage";

import { ShopPage }       from "./pages/customer/ShopPage";
import { CheckoutPage }   from "./pages/customer/CheckoutPage";
import { PaymentPage }    from "./pages/customer/PaymentPage";
import { TrackOrderPage } from "./pages/customer/TrackOrderPage";

import { Alert }   from "./components/Alert";
import { initProducts, initResellers, initShopProducts, initOrders, initWalletEntries } from "./data/mockData";
import { T, F }    from "./styles/tokens";
import { useIsMobile } from "./hooks/useMediaQuery";
import type { AdminUser, ResellerUser, AdminPageId, ResellerPageId, Product, ShopProduct, Order, WalletEntry, AlertType } from "./types";

// ════════════════════════════════════════════════════════════
//  AUTH CONTEXT
// ════════════════════════════════════════════════════════════
interface AuthContextType {
  adminUser:       AdminUser    | null;
  resellerUser:    ResellerUser | null;
  resellers:       ResellerUser[];
  products:        Product[];
  shopProducts:    ShopProduct[];
  orders:          Order[];
  walletEntries:   WalletEntry[];
  setResellers:    React.Dispatch<React.SetStateAction<ResellerUser[]>>;
  setProducts:     React.Dispatch<React.SetStateAction<Product[]>>;
  setShopProducts: React.Dispatch<React.SetStateAction<ShopProduct[]>>;
  setOrders:       React.Dispatch<React.SetStateAction<Order[]>>;
  loginAdmin:      (u: AdminUser)    => void;
  loginReseller:   (u: ResellerUser) => void;
  logout:          () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);
const useAuth = () => useContext(AuthContext)!;

// ════════════════════════════════════════════════════════════
//  PROTECTED ROUTES
// ════════════════════════════════════════════════════════════
const RequireAdmin = ({ children }: { children: ReactNode }) => {
  const { adminUser } = useAuth();
  return adminUser ? <>{children}</> : <Navigate to="/login" replace />;
};

const RequireReseller = ({ children }: { children: ReactNode }) => {
  const { resellerUser } = useAuth();
  return resellerUser ? <>{children}</> : <Navigate to="/login" replace />;
};

// ════════════════════════════════════════════════════════════
//  ADMIN LAYOUT
// ════════════════════════════════════════════════════════════
const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { resellers, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const isMobile  = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);

  // Auto-collapse on mobile
  useEffect(() => { if (isMobile) setCollapsed(true); }, [isMobile]);

  const pageMap: Record<string, AdminPageId> = {
    "/admin/dashboard": "dashboard",
    "/admin/products":  "products",
    "/admin/resellers": "resellers",
    "/admin/orders":    "orders",
  };
  const currentPage  = pageMap[location.pathname] ?? "dashboard";
  const pendingCount = resellers.filter((r: ResellerUser) => r.status === "pending").length;
  const mobileDrawerOpen = isMobile && !collapsed;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {mobileDrawerOpen && <div className="sidebar-backdrop" onClick={() => setCollapsed(true)} />}
      <AdminSidebar
        page={currentPage}
        setPage={p => navigate(`/admin/${p}`)}
        onLogout={logout}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        pendingCount={pendingCount}
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <AdminTopbar page={currentPage} onToggle={() => setCollapsed(c => !c)} />
        <main style={{ flex: 1, padding: isMobile ? "16px" : "24px 28px", overflowY: "auto" }}>{children}</main>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  RESELLER LAYOUT
// ════════════════════════════════════════════════════════════
const ResellerLayout = ({ children }: { children: ReactNode }) => {
  const { resellerUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);

  // Auto-collapse on mobile
  useEffect(() => { if (isMobile) setCollapsed(true); }, [isMobile]);

  const pageMap: Record<string, ResellerPageId> = {
    "/reseller/dashboard":   "dashboard",
    "/reseller/catalog":     "catalog",
    "/reseller/my-products": "my-products",
    "/reseller/orders":      "orders",
    "/reseller/wallet":      "wallet",
  };
  const currentPage = pageMap[location.pathname] ?? "dashboard";
  const mobileDrawerOpen = isMobile && !collapsed;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {mobileDrawerOpen && <div className="sidebar-backdrop" onClick={() => setCollapsed(true)} />}
      <ResellerSidebar
        page={currentPage}
        setPage={p => navigate(`/reseller/${p}`)}
        onLogout={logout}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        user={resellerUser!}
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <ResellerTopbar page={currentPage} onToggle={() => setCollapsed(c => !c)} user={resellerUser!} />
        <main style={{ flex: 1, padding: isMobile ? "16px" : "24px 28px", overflowY: "auto" }}>{children}</main>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  LOGIN PAGE
// ════════════════════════════════════════════════════════════
const ADMIN_CREDS = { email: "admin@rms.com", password: "admin123" };

const LoginPage = () => {
  const { loginAdmin, loginReseller, resellers } = useAuth();
  const navigate = useNavigate();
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
      if (email === ADMIN_CREDS.email && pass === ADMIN_CREDS.password) {
        loginAdmin({ email, role: "admin" });
        navigate("/admin/dashboard");
        return;
      }
      const reseller = resellers.find((r: ResellerUser) => r.email === email && r.password === pass);
      if (!reseller) { setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง (BR-18)"); return; }
      if (reseller.status === "approved") { loginReseller(reseller); navigate("/reseller/dashboard"); return; }
      if (reseller.status === "pending")  { setStatusMsg({ type: "warning", msg: "บัญชีรออนุมัติ — กรุณารอการติดต่อจาก Admin (BR-16)" }); return; }
      if (reseller.status === "rejected") { setStatusMsg({ type: "error",   msg: "บัญชีนี้ไม่ได้รับการอนุมัติ — กรุณาติดต่อ Admin (BR-17)" }); return; }
    }, 600);
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ position: "fixed", inset: 0, backgroundImage: "linear-gradient(rgba(88,166,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(88,166,255,.04) 1px,transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />
      <div style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 1 }}>
        <div style={{ background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`, boxShadow: "0 24px 64px rgba(0,0,0,.5)", overflow: "hidden" }}>
          <div style={{ height: 3, background: `linear-gradient(90deg,${T.accent},#bc8cff,transparent)` }} />
          <div style={{ padding: "32px 32px 28px" }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🛡️</div>
              <h1 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: "0 0 4px", ...F }}>RMS — เข้าสู่ระบบ</h1>
              <p style={{ color: T.muted, fontSize: 13, margin: 0, ...F }}>URL: <span style={{ color: T.accent }}>/login</span></p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
              <div style={{ background: "rgba(88,166,255,.06)", border: "1px solid rgba(88,166,255,.2)", borderRadius: 8, padding: "8px 12px", fontSize: 11, color: T.muted, ...F }}>
                <div style={{ color: T.accent, fontWeight: 700, marginBottom: 2 }}>🛡️ Admin</div>→ /admin/dashboard
              </div>
              <div style={{ background: "rgba(188,140,255,.06)", border: "1px solid rgba(188,140,255,.2)", borderRadius: 8, padding: "8px 12px", fontSize: 11, color: T.muted, ...F }}>
                <div style={{ color: "#bc8cff", fontWeight: 700, marginBottom: 2 }}>🏪 Reseller</div>→ /reseller/dashboard
              </div>
            </div>
            {error     && <Alert type="error"          message={error}          onClose={() => setError("")} />}
            {statusMsg && <Alert type={statusMsg.type} message={statusMsg.msg}  onClose={() => setStatusMsg(null)} />}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6, ...F }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && submit()} placeholder="กรอก Email ของคุณ"
                style={{ width: "100%", padding: "10px 13px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14, ...F, boxSizing: "border-box", outline: "none" }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6, ...F }}>Password</label>
              <div style={{ position: "relative" }}>
                <input type={showPw ? "text" : "password"} value={pass} onChange={e => setPass(e.target.value)} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && submit()} placeholder="••••••••"
                  style={{ width: "100%", padding: "10px 40px 10px 13px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14, ...F, boxSizing: "border-box", outline: "none" }} />
                <button onClick={() => setShowPw(s => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 14, padding: 0 }}>
                  {showPw ? "🙈" : "👁"}
                </button>
              </div>
            </div>
            <button onClick={submit} disabled={loading}
              style={{ width: "100%", padding: 11, background: loading ? "rgba(88,166,255,.3)" : T.accent, border: "none", borderRadius: 9, color: loading ? T.muted : "#0d1117", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", ...F }}>
              {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ →"}
            </button>
          </div>
        </div>
        <div style={{ marginTop: 12, padding: "12px 16px", background: "rgba(255,255,255,.02)", border: `1px solid ${T.border2}`, borderRadius: 8 }}>
          <p style={{ color: T.dim, fontSize: 11, margin: "0 0 5px", fontWeight: 700, ...F }}>Demo accounts:</p>
          <p style={{ color: T.muted, fontSize: 11, margin: "0 0 3px", ...F }}>🛡️ admin@rms.com / admin123</p>
          <p style={{ color: T.muted, fontSize: 11, margin: "0 0 3px", ...F }}>✅ malee@email.com / password123 (approved)</p>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, ...F }}>⏳ somchai@email.com / password123 (pending)</p>
        </div>
        <p style={{ textAlign: "center", color: T.muted, fontSize: 13, marginTop: 14, ...F }}>
          สมัครเป็นตัวแทน?{" "}
          <button onClick={() => navigate("/register")} style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontSize: 13, padding: 0, ...F }}>สมัครสมาชิก</button>
        </p>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  APP ROOT
// ════════════════════════════════════════════════════════════
export default function App() {
  const [adminUser,    setAdminUser]    = useState<AdminUser    | null>(null);
  const [resellerUser, setResellerUser] = useState<ResellerUser | null>(null);
  const [resellers,    setResellers]    = useState<ResellerUser[]>(initResellers);
  const [products,     setProducts]     = useState<Product[]>(initProducts);
  const [shopProducts, setShopProducts] = useState<ShopProduct[]>(initShopProducts);
  const [orders,       setOrders]       = useState<Order[]>(initOrders);
  const [walletEntries]                 = useState<WalletEntry[]>(initWalletEntries);

  const navigate = useNavigate();

  const loginAdmin    = (u: AdminUser)    => setAdminUser(u);
  const loginReseller = (u: ResellerUser) => setResellerUser(u);
  const logout = () => { setAdminUser(null); setResellerUser(null); navigate("/login"); };

  const myShopProducts  = shopProducts.filter(sp => sp.shopId === resellerUser?.id);
  const myWalletEntries = walletEntries.filter(w =>
    orders.filter(o => o.resellerId === resellerUser?.id).some(o => o.id === w.orderId)
  );

  const handleAddToShop      = (p: Product, price: number) =>
    setShopProducts(ps => [...ps, { id: Date.now(), productId: p.id, shopId: resellerUser!.id, name: p.name, imagePreview: p.imagePreview, description: p.description, cost: p.cost, minPrice: p.minPrice, stock: p.stock, sellingPrice: price }]);
  const handleUpdatePrice    = (sp: ShopProduct, price: number) => setShopProducts(ps => ps.map(x => x.id === sp.id ? { ...x, sellingPrice: price } : x));
  const handleRemoveFromShop = (id: number) => setShopProducts(ps => ps.filter(x => x.id !== id));
  const handleRegister       = (u: ResellerUser) => { setResellers(rs => [...rs, u]); navigate("/register/success"); };

  // BR-26: สร้างออเดอร์ใหม่
  const handlePlaceOrder = (order: Order) => {
    setOrders(os => [...os, order]);
  };

  // BR-28 + BR-29: ชำระเงินสำเร็จ → ตัดสต็อก
  const handlePaymentSuccess = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    // ตัดสต็อกสินค้า (BR-29)
    setShopProducts(ps => ps.map(sp =>
      sp.productId === order.productId ? { ...sp, stock: Math.max(0, sp.stock - order.qty) } : sp
    ));
    // อัปเดตสต็อกใน products ด้วย
    setProducts(ps => ps.map(p =>
      p.id === order.productId ? { ...p, stock: Math.max(0, p.stock - order.qty) } : p
    ));
  };

  return (
    <AuthContext.Provider value={{ adminUser, resellerUser, resellers, products, shopProducts, orders, walletEntries, setResellers, setProducts, setShopProducts, setOrders, loginAdmin, loginReseller, logout }}>
      <Routes>

        {/* ── Default ── */}
        <Route path="/"      element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />

        {/* ── Register ── */}
        <Route path="/register"         element={<RegisterPage onRegister={handleRegister} onGoLogin={() => navigate("/login")} existingResellers={resellers} />} />
        <Route path="/register/success" element={<RegisterSuccessPage onGoLogin={() => navigate("/login")} />} />

        {/* ── Admin ── */}
        <Route path="/admin/dashboard" element={<RequireAdmin><AdminLayout><AdminDashboard products={products} resellers={resellers} orders={orders} /></AdminLayout></RequireAdmin>} />
        <Route path="/admin/products"  element={<RequireAdmin><AdminLayout><AdminProducts  products={products} setProducts={setProducts} orders={orders} /></AdminLayout></RequireAdmin>} />
        <Route path="/admin/resellers" element={<RequireAdmin><AdminLayout><AdminResellers resellers={resellers} setResellers={setResellers} /></AdminLayout></RequireAdmin>} />
        <Route path="/admin/orders"    element={<RequireAdmin><AdminLayout><AdminOrders    orders={orders} setOrders={setOrders} /></AdminLayout></RequireAdmin>} />

        {/* ── Reseller ── */}
        <Route path="/reseller/dashboard"   element={<RequireReseller><ResellerLayout><ResellerDashboard user={resellerUser!} shopProducts={myShopProducts} orders={orders} walletEntries={myWalletEntries} /></ResellerLayout></RequireReseller>} />
        <Route path="/reseller/catalog"     element={<RequireReseller><ResellerLayout><CatalogPage user={resellerUser!} products={products} shopProducts={myShopProducts} onAddToShop={handleAddToShop} onUpdatePrice={handleUpdatePrice} /></ResellerLayout></RequireReseller>} />
        <Route path="/reseller/my-products" element={<RequireReseller><ResellerLayout><MyProductsPage shopProducts={myShopProducts} onRemove={handleRemoveFromShop} onUpdatePrice={handleUpdatePrice} /></ResellerLayout></RequireReseller>} />
        <Route path="/reseller/orders"      element={<RequireReseller><ResellerLayout><ResellerOrders user={resellerUser!} orders={orders} /></ResellerLayout></RequireReseller>} />
        <Route path="/reseller/wallet"      element={<RequireReseller><ResellerLayout><WalletPage walletEntries={myWalletEntries} /></ResellerLayout></RequireReseller>} />

        {/* ── Customer (ไม่ต้อง login) ── */}
        <Route path="/shop/:slug"                    element={<ShopPage     resellers={resellers} shopProducts={shopProducts} />} />
        <Route path="/shop/:slug/checkout"           element={<CheckoutPage resellers={resellers} shopProducts={shopProducts} onPlaceOrder={handlePlaceOrder} />} />
        <Route path="/shop/:slug/payment/:orderId"   element={<PaymentPage  orders={orders} onPaymentSuccess={handlePaymentSuccess} />} />
        <Route path="/track-order"                   element={<TrackOrderPage orders={orders} />} />

        {/* ── 404 ── */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </AuthContext.Provider>
  );
}
