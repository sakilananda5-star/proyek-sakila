import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
 LayoutDashboard, Package, ArrowDownToLine, ArrowUpFromLine, RefreshCw, BellRing, Truck,
 ChartNoAxesCombined, Users, Settings, Search, Bell, ChevronDown, Plus, Download,
 ArrowUpRight, ArrowDownRight, MoreHorizontal, AlertTriangle, CheckCircle2, Clock3, Boxes,
 ShoppingBasket, ScanBarcode, SlidersHorizontal, FileSpreadsheet, CalendarDays, Menu, X,
 CircleHelp, Command, Filter, Eye, EyeOff, Check, XCircle, ShieldCheck, FileText, Phone, Mail, MapPin, Sparkles,
 User, UserCog, LogOut, Lock, Store, Pencil, RotateCcw
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import './style.css';

const nav = [
 {section:'RINGKASAN',items:[['Dashboard',LayoutDashboard],['Produk & Varian',Package],['Barang Masuk',ArrowDownToLine],['Barang Keluar',ArrowUpFromLine]]},
 {section:'PENGELOLAAN',items:[['Stock Opname',RefreshCw],['Peringatan Restock',BellRing],['Pemasok',Truck],['Mutasi Stok',Boxes]]},
 {section:'ANALISIS',items:[['Laporan',ChartNoAxesCombined],['Akun Owner',Users]]}
];

const initialProducts = [
 {sku:'SKL-VL-SQ-CRM',name:'Voal Premium',variant:'Segi empat · Cream',material:'Voal',model:'Segi empat',color:'Cream',size:'115 × 115 cm',stock:42,min:20,price:28000,category:'Daily Wear',supplier:'CV Berkah Textile',tone:'#e8d7bd'},
 {sku:'SKL-CT-PM-BLK',name:'Ceruty Babydoll',variant:'Pashmina · Hitam',material:'Ceruty',model:'Pashmina',color:'Hitam',size:'180 × 75 cm',stock:8,min:15,price:32000,category:'Premium',supplier:'Hijab Supply Bogor',tone:'#343b3c'},
 {sku:'SKL-JR-IN-OLV',name:'Jersey Premium',variant:'Instan · Olive',material:'Jersey',model:'Instan',color:'Olive',size:'All size',stock:6,min:12,price:35000,category:'Instant',supplier:'CV Berkah Textile',tone:'#8b9275'},
 {sku:'SKL-PR-SQ-WHT',name:'Paris Japan',variant:'Segi empat · Putih',material:'Paris',model:'Segi empat',color:'Putih',size:'110 × 110 cm',stock:56,min:20,price:18000,category:'Daily Wear',supplier:'Sakura Hijab',tone:'#f2f0e8'},
 {sku:'SKL-VL-PM-MOC',name:'Voal Ultrafine',variant:'Pashmina · Mocca',material:'Voal',model:'Pashmina',color:'Mocca',size:'180 × 75 cm',stock:14,min:15,price:30000,category:'Premium',supplier:'Hijab Supply Bogor',tone:'#a98770'},
 {sku:'SKL-CT-SQ-LIL',name:'Ceruty Babydoll',variant:'Segi empat · Lilac',material:'Ceruty',model:'Segi empat',color:'Lilac',size:'115 × 115 cm',stock:27,min:12,price:32000,category:'Daily Wear',supplier:'Sakura Hijab',tone:'#b7a6c8'}
];

const initialSuppliers = [
 {id: 1, name: 'CV Berkah Textile', categories: 'Voal, Jersey', phone: '0812-8800-1221', email: 'supplier@berkahtextile.id', address: 'Jl. Raya Tajur No. 45, Bogor Timur', status: 'Aktif'},
 {id: 2, name: 'Hijab Supply Bogor', categories: 'Ceruty, Voal Premium', phone: '0813-9912-4550', email: 'halo@hijabsupply.id', address: 'Kawasan Industri Sentul Blok B3, Bogor', status: 'Aktif'},
 {id: 3, name: 'Sakura Hijab', categories: 'Paris, Ceruty', phone: '0857-2100-3210', email: 'sakura@supplier.id', address: 'Jl. Pajajaran No. 112, Bogor Tengah', status: 'Aktif'}
];

const initialMutations = [
 {id: 1, time: '23 Okt 2026, 14:32', type: 'Barang masuk', product: 'Voal Premium', sku: 'SKL-VL-SQ-CRM', change: 24, officer: 'Sakila Putri (Owner)', ref: 'INV-1024', note: 'Penerimaan stok harian'},
 {id: 2, time: '23 Okt 2026, 13:10', type: 'Barang keluar', product: 'Ceruty Babydoll', sku: 'SKL-CT-PM-BLK', change: -5, officer: 'Sakila Putri (Owner)', ref: 'TRX-2810', note: 'Penjualan toko offline'},
 {id: 3, time: '22 Okt 2026, 16:45', type: 'Stock opname', product: 'Jersey Premium', sku: 'SKL-JR-IN-OLV', change: -2, officer: 'Sakila Putri (Owner)', ref: 'SO-009', note: 'Selisih hitung fisik berkurang'},
 {id: 4, time: '22 Okt 2026, 11:22', type: 'Barang keluar', product: 'Paris Japan', sku: 'SKL-PR-SQ-WHT', change: -8, officer: 'Sakila Putri (Owner)', ref: 'TRX-2801', note: 'Penjualan online marketplace'},
 {id: 5, time: '21 Okt 2026, 09:14', type: 'Barang masuk', product: 'Voal Ultrafine', sku: 'SKL-VL-PM-MOC', change: 30, officer: 'Sakila Putri (Owner)', ref: 'INV-1021', note: 'Restock reguler pemasok'}
];

const chartData = [
 {day:'Sen',masuk:42,keluar:28},{day:'Sel',masuk:35,keluar:41},{day:'Rab',masuk:58,keluar:34},
 {day:'Kam',masuk:30,keluar:47},{day:'Jum',masuk:66,keluar:39},{day:'Sab',masuk:48,keluar:55},{day:'Min',masuk:72,keluar:31}
];

const money = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(n);

function App(){
 const [isLoggedIn, setIsLoggedIn] = useState(false);
 const [page, setPage] = useState('Dashboard');
 const [products, setProducts] = useState(initialProducts);
 const [suppliers, setSuppliers] = useState(initialSuppliers);
 const [mutations, setMutations] = useState(initialMutations);
 const [restockRequests, setRestockRequests] = useState({});
 const [query, setQuery] = useState('');
 const [modal, setModal] = useState('');
 const [mobileNav, setMobileNav] = useState(false);
 const [toast, setToast] = useState('');
 const [filter, setFilter] = useState('Semua');
 const [categoryFilter, setCategoryFilter] = useState('Semua');
 const [detailProduct, setDetailProduct] = useState(null);
 const [editingProduct, setEditingProduct] = useState(null);
 const [detailSupplier, setDetailSupplier] = useState(null);
 const [exportPreview, setExportPreview] = useState(null);
 const [userProfile, setUserProfile] = useState({
  name: 'Sakila Putri',
  email: 'sakila@hijabsakila.id',
  phone: '0812-8877-6655',
  storeName: 'Toko Hijab Sakila Kab. Bogor'
 });
 const [profileMenuOpen, setProfileMenuOpen] = useState(false);
 const [storeMenuOpen, setStoreMenuOpen] = useState(false);
 const searchInputRef = useRef(null);
 const profileMenuRef = useRef(null);
 const storeMenuRef = useRef(null);

 const low = useMemo(() => products.filter(p => p.stock <= p.min), [products]);
 const activeLow = useMemo(() => low.filter(p => restockRequests[p.sku]?.status !== 'cancelled'), [low, restockRequests]);

 const filtered = useMemo(() => products.filter(p => {
  const searchStr = (p.name + ' ' + p.sku + ' ' + p.variant + ' ' + p.material + ' ' + p.category + ' ' + p.color + ' ' + p.model).toLowerCase();
  const matchQuery = searchStr.includes(query.toLowerCase());
  const matchStock = filter === 'Semua' || (filter === 'Stok menipis' ? p.stock <= p.min : filter === 'Stok aman' ? p.stock > p.min : true);
  const matchCategory = categoryFilter === 'Semua' || p.category === categoryFilter;
  return matchQuery && matchStock && matchCategory;
 }), [products, query, filter, categoryFilter]);

 const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2800); };
 const go = (name) => { setPage(name); setMobileNav(false); setQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
 const resetFilters = () => { setQuery(''); setFilter('Semua'); setCategoryFilter('Semua'); notify('Filter pencarian telah direset'); };

 useEffect(() => {
  const handleKeyDown = (e) => {
   if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (searchInputRef.current) searchInputRef.current.focus();
   }
   if (e.key === 'Escape') {
    setProfileMenuOpen(false);
    setStoreMenuOpen(false);
   }
  };
  const handleClickOutside = (e) => {
   if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
    setProfileMenuOpen(false);
   }
   if (storeMenuRef.current && !storeMenuRef.current.contains(e.target)) {
    setStoreMenuOpen(false);
   }
  };
  window.addEventListener('keydown', handleKeyDown);
  document.addEventListener('mousedown', handleClickOutside);
  return () => {
   window.removeEventListener('keydown', handleKeyDown);
   document.removeEventListener('mousedown', handleClickOutside);
  };
 }, []);

 const addProduct = (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const material = f.get('material')?.toString() || 'Voal';
  const model = f.get('model')?.toString() || 'Segi empat';
  const color = f.get('color')?.toString().trim() || 'Polos';
  const size = f.get('size')?.toString().trim() || '115 × 115 cm';
  const category = f.get('category')?.toString() || 'Daily Wear';
  const supplier = f.get('supplier')?.toString() || 'CV Berkah Textile';
  const stock = Math.max(0, Number(f.get('stock') || 0));
  const min = Math.max(0, Number(f.get('min') || 10));
  const price = Math.max(0, Number(f.get('price') || 0));

  if (!name) { notify('Nama produk wajib diisi'); return; }

  const matPrefix = material.slice(0, 2).toUpperCase();
  const modPrefix = model.slice(0, 2).toUpperCase();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const tones = ['#e8d7bd', '#d4b8b8', '#c9b1a5', '#e4d2cb', '#d7c6b3', '#b7a6c8', '#8b9275', '#f2f0e8'];
  const tone = tones[Math.floor(Math.random() * tones.length)];

  const item = {
   sku: `SKL-${matPrefix}-${modPrefix}-${randomSuffix}`,
   name,
   variant: `${model} · ${color}`,
   material,
   model,
   color,
   size,
   stock,
   min,
   price,
   category,
   supplier,
   tone
  };

  setProducts([item, ...products]);
  setModal('');
  notify(`Varian ${item.name} (${item.sku}) berhasil disimpan (in-memory demo)`);
 };

 const addSupplier = (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const categories = f.get('categories')?.toString().trim() || 'Kain Kerudung';
  const phone = f.get('phone')?.toString().trim() || '-';
  const email = f.get('email')?.toString().trim() || '-';
  const address = f.get('address')?.toString().trim() || 'Bogor, Jawa Barat';

  if (!name) { notify('Nama pemasok wajib diisi'); return; }

  const newSupplier = {
   id: Date.now(),
   name,
   categories,
   phone,
   email,
   address,
   status: 'Aktif'
  };

  setSuppliers([...suppliers, newSupplier]);
  setModal('');
  notify(`Pemasok "${name}" berhasil ditambahkan (in-memory demo)`);
 };

 const recordTransaction = ({ type, sku, qty, ref, note }) => {
  const p = products.find(x => x.sku === sku);
  if (!p) { notify('Varian produk tidak ditemukan'); return false; }
  if (qty <= 0) { notify('Jumlah unit harus lebih dari 0'); return false; }

  if (type === 'out' && qty > p.stock) {
   notify(`Gagal: Jumlah keluar (${qty}) melebihi stok yang ada (${p.stock} unit)`);
   return false;
  }

  const delta = type === 'in' ? qty : -qty;
  const newStock = Math.max(0, p.stock + delta);
  setProducts(products.map(x => x.sku === sku ? { ...x, stock: newStock } : x));

  const now = new Date();
  const timeStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const mutationType = type === 'in' ? 'Barang masuk' : 'Barang keluar';
  const officerName = `${userProfile.name} (Owner)`;
  const finalRef = ref || (type === 'in' ? `INV-${Math.floor(1000 + Math.random() * 9000)}` : `TRX-${Math.floor(2000 + Math.random() * 8000)}`);

  const entry = {
   id: Date.now(),
   time: timeStr,
   type: mutationType,
   product: p.name,
   sku: p.sku,
   change: delta,
   officer: officerName,
   ref: finalRef,
   note: note || (type === 'in' ? 'Penerimaan stok dari pemasok' : 'Pengeluaran inventaris')
  };

  setMutations([entry, ...mutations]);
  notify(type === 'in' ? `Barang masuk ${qty} unit dicatat ke mutasi (demo)` : `Barang keluar ${qty} unit dicatat ke mutasi (demo)`);
  return true;
 };

 const applyStockOpnameAdjustment = (counts) => {
  const now = new Date();
  const timeStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const officerName = `${userProfile.name} (Owner)`;
  let adjustedCount = 0;
  const newMutations = [];

  const updatedProducts = products.map(p => {
   const physical = Number(counts[p.sku] ?? p.stock);
   const diff = physical - p.stock;
   if (diff !== 0) {
    adjustedCount++;
    newMutations.push({
     id: Date.now() + Math.random(),
     time: timeStr,
     type: 'Stock opname',
     product: p.name,
     sku: p.sku,
     change: diff,
     officer: officerName,
     ref: `SO-${Math.floor(100 + Math.random() * 900)}`,
     note: `Penyesuaian stok opname (${diff > 0 ? '+' : ''}${diff} unit)`
    });
    return { ...p, stock: physical };
   }
   return p;
  });

  if (adjustedCount === 0) {
   notify('Semua stok fisik telah sesuai dengan stok sistem. Tidak ada adjustment diperlukan.');
   return;
  }

  setProducts(updatedProducts);
  setMutations([...newMutations, ...mutations]);
  notify(`Penyesuaian berhasil diterapkan untuk ${adjustedCount} varian dan dicatat ke mutasi (demo)`);
 };

 const handleRestockAction = (sku) => {
  const currentReq = restockRequests[sku];
  if (!currentReq || currentReq.status === 'suggested' || currentReq.status === 'cancelled') {
   setRestockRequests({
    ...restockRequests,
    [sku]: { status: 'approved', date: 'Hari ini', approvedBy: `${userProfile.name} (Owner)` }
   });
   notify(`Kebutuhan restock ${sku} disetujui langsung oleh Owner (${userProfile.name})`);
  } else if (currentReq.status === 'approved') {
   setRestockRequests({
    ...restockRequests,
    [sku]: { status: 'ordered', date: 'Hari ini', approvedBy: `${userProfile.name} (Owner)` }
   });
   notify(`Surat Pesanan (PO) untuk ${sku} telah diterbitkan ke pemasok (demo)`);
  }
 };

 const handleCancelRestock = (sku, reason = '') => {
  const target = products.find(p => p.sku === sku);
  const pName = target ? target.name : sku;
  setRestockRequests({
   ...restockRequests,
   [sku]: {
    status: 'cancelled',
    date: 'Hari ini',
    approvedBy: `${userProfile.name} (Owner)`,
    cancelReason: reason || 'Dibatalkan oleh Owner'
   }
  });
  notify(`Restock varian ${pName} (${sku}) berhasil dibatalkan`);
 };

 const handleRestoreRestock = (sku) => {
  const target = products.find(p => p.sku === sku);
  const pName = target ? target.name : sku;
  setRestockRequests({
   ...restockRequests,
   [sku]: {
    status: 'suggested',
    date: 'Hari ini'
   }
  });
  notify(`Status restock ${pName} (${sku}) dikembalikan ke antrean usulan`);
 };

 const updateProduct = (e) => {
  e.preventDefault();
  if (!editingProduct) return;
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const category = f.get('category')?.toString() || editingProduct.category;
  const material = f.get('material')?.toString() || editingProduct.material;
  const model = f.get('model')?.toString() || editingProduct.model;
  const color = f.get('color')?.toString().trim() || editingProduct.color;
  const size = f.get('size')?.toString().trim() || editingProduct.size;
  const supplier = f.get('supplier')?.toString() || editingProduct.supplier;
  const stock = Math.max(0, Number(f.get('stock') || 0));
  const min = Math.max(0, Number(f.get('min') || 10));
  const price = Math.max(0, Number(f.get('price') || 0));

  if (!name) { notify('Nama produk tidak boleh kosong'); return; }

  const updated = products.map(p => {
   if (p.sku === editingProduct.sku) {
    return {
     ...p,
     name,
     variant: `${model} · ${color}`,
     material,
     model,
     color,
     size,
     stock,
     min,
     price,
     category,
     supplier
    };
   }
   return p;
  });

  setProducts(updated);
  setEditingProduct(null);
  setModal('');
  notify(`Data varian produk ${name} (${editingProduct.sku}) berhasil disimpan!`);
 };

 // JIKA BELUM LOGIN: Tampilkan Halaman Login Khusus Owner
 if (!isLoggedIn) {
  const isToastError = toast.includes('tidak') || toast.includes('Gagal');
  const isToastSuccess = toast.includes('sesuai') || toast.includes('berhasil') || toast.includes('Selamat');
  return (
   <>
    <LoginPage
     onLogin={() => {
      setIsLoggedIn(true);
      notify(`Selamat datang di Toko Hijab Sakila, ${userProfile.name}!`);
     }}
     userProfile={userProfile}
     notify={notify}
    />
    {toast && (
     <div className={`toast ${isToastError ? 'toast-error' : isToastSuccess ? 'toast-success' : ''}`}>
      {isToastError ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
      {toast}
     </div>
    )}
   </>
  );
 }

 return (
  <div className="app-shell">
   <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
    <div className="brand">
     <div className="brand-mark"><span></span><span></span><span></span></div>
     <div><div className="brand-name">sakila<span>.</span></div><div className="brand-sub">INVENTORY SYSTEM</div></div>
     <button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18} /></button>
    </div>
    {/* Interactive Store Switcher Popover */}
    <div className="store-switcher-wrapper" ref={storeMenuRef}>
     <button
      type="button"
      className={`store-switch-trigger ${storeMenuOpen ? 'open' : ''}`}
      onClick={() => setStoreMenuOpen(!storeMenuOpen)}
      aria-haspopup="dialog"
      aria-expanded={storeMenuOpen}
      aria-label="Pilih cabang toko inventaris"
     >
      <div className="store-icon">HS</div>
      <div className="store-text">
       <strong>Toko Hijab Sakila</strong>
       <small>Kab. Bogor, Jawa Barat</small>
      </div>
      <ChevronDown size={15} className={`store-chevron ${storeMenuOpen ? 'rotate' : ''}`} />
     </button>

     {storeMenuOpen && (
      <div className="store-popover" role="dialog" aria-label="Daftar Cabang Toko">
       <div className="store-popover-header">
        <span className="store-popover-label">CABANG TOKO</span>
        <span className="store-mode-pill">Single-Tenant</span>
       </div>

       <div className="store-list">
        <button
         type="button"
         className="store-item active"
         onClick={() => {
          notify('Cabang aktif: Toko Hijab Sakila - Kab. Bogor');
          setStoreMenuOpen(false);
         }}
         title="Cabang aktif saat ini: Toko Hijab Sakila - Kab. Bogor"
        >
         <div className="store-item-icon-box active">
          <Store size={15} />
         </div>
         <div className="store-item-body">
          <div className="store-item-title">Toko Hijab Sakila - Kab. Bogor</div>
          <div className="store-item-sub">Cabang Utama · Pusat Distribusi</div>
         </div>
         <span className="store-status-badge">
          <Check size={12} strokeWidth={2.5} />
          <span>Aktif</span>
         </span>
        </button>
       </div>

       <div className="store-popover-divider"></div>

       <div className="store-disabled-wrapper">
        <button
         type="button"
         className="store-item disabled"
         aria-disabled="true"
         title="Saat ini sistem berjalan dalam mode Single-Tenant / 1 Cabang"
         onClick={() => notify('Info: Saat ini sistem berjalan dalam mode Single-Tenant / 1 Cabang')}
        >
         <div className="store-item-icon-box disabled">
          <Plus size={14} />
         </div>
         <div className="store-item-body">
          <div className="store-item-title">+ Tambah Cabang (Fitur Multi-Store)</div>
          <div className="store-item-sub">
           <Lock size={10} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '3px' }} />
           Mode Single-Tenant / 1 Cabang
          </div>
         </div>
        </button>
        <div className="store-tooltip-box" role="tooltip">
         Saat ini sistem berjalan dalam mode Single-Tenant / 1 Cabang
        </div>
       </div>
      </div>
     )}
    </div>
    <nav>
     {nav.map(group => (
      <div className="nav-group" key={group.section}>
       <div className="nav-label">{group.section}</div>
       {group.items.map(([name, Icon]) => (
        <button key={name} onClick={() => go(name)} className={`nav-item ${page === name ? 'active' : ''}`}>
         <Icon size={18} strokeWidth={1.8} />
         <span>{name}</span>
         {name === 'Peringatan Restock' && <span className="nav-count">{activeLow.length}</span>}
        </button>
       ))}
      </div>
     ))}
    </nav>
    <div className="sidebar-bottom">
     <div className="help-card">
      <div className="help-icon"><CircleHelp size={17} /></div>
      <div>
       <strong>Butuh bantuan?</strong>
       <p>Panduan penggunaan aplikasi</p>
       <button onClick={() => notify('Panduan operasional Toko Hijab Sakila siap disajikan')}>Lihat panduan <ArrowUpRight size={13} /></button>
      </div>
     </div>
     <button className="nav-item" onClick={() => notify('Pengaturan sistem: Mode akses Owner aktif')}>
      <Settings size={18} /><span>Pengaturan</span>
     </button>
     <div className="sidebar-version">SAKILA INVENTORY <span>v0.1.0 · OWNER ACCESS</span></div>
    </div>
   </aside>

   {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)}></div>}

   <main className="main-area">
    <header className="topbar">
     <div className="topbar-left">
      <button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20} /></button>
      <div className="breadcrumbs">Workspace <span>/</span> <strong>{page}</strong></div>
     </div>
     <div className="topbar-actions">
      <div className="global-search" onClick={() => { if (page !== 'Produk & Varian') go('Produk & Varian'); }}>
       <Search size={16} />
       <input
        ref={searchInputRef}
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Cari produk, SKU, varian..."
       />
       <kbd>⌘ K</kbd>
      </div>
      <button className="icon-btn notification-btn" onClick={() => go('Peringatan Restock')} aria-label="Notifikasi">
       <Bell size={18} />{activeLow.length > 0 && <i />}
      </button>
      <div className="top-divider"></div>

      {/* Profile Trigger & Dropdown Menu */}
      <div className="profile-wrapper" ref={profileMenuRef}>
       <button
        className={`profile-trigger ${profileMenuOpen ? 'active' : ''}`}
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        aria-label="Menu profil pengguna"
        aria-expanded={profileMenuOpen}
        title="Klik untuk membuka menu profil & logout"
       >
        <div className="avatar">SP</div>
        <div className="profile-info">
         <strong>{userProfile.name}</strong>
         <small>Owner (Pemilik)</small>
        </div>
        <ChevronDown
         size={15}
         style={{
          transform: profileMenuOpen ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.18s ease'
         }}
        />
       </button>

       {profileMenuOpen && (
        <div className="profile-dropdown">
         <div className="profile-dropdown-header">
          <div className="avatar">SP</div>
          <div style={{ minWidth: 0, flex: 1 }}>
           <div className="profile-dropdown-name">{userProfile.name}</div>
           <div className="profile-dropdown-email">{userProfile.email}</div>
          </div>
         </div>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           setModal('edit_profile');
          }}
         >
          <UserCog size={15} />
          <span>Edit Profil Owner</span>
         </button>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           go('Akun Owner');
          }}
         >
          <ShieldCheck size={15} />
          <span>Profil & Wewenang Owner</span>
         </button>

         <div className="dropdown-divider"></div>

         <button
          className="profile-dropdown-item danger"
          onClick={() => {
           setProfileMenuOpen(false);
           setModal('logout_confirm');
          }}
         >
          <LogOut size={15} />
          <span>Logout (Keluar Sistem)</span>
         </button>
        </div>
       )}
      </div>
     </div>
    </header>

    <div className="page-content">
     {page === 'Dashboard' && (
      <Dashboard
       products={products}
       low={low}
       go={go}
       notify={notify}
       setDetailProduct={setDetailProduct}
       setEditingProduct={setEditingProduct}
       setModal={setModal}
      />
     )}
     {page === 'Produk & Varian' && (
      <Products
       products={filtered}
       query={query}
       setQuery={setQuery}
       filter={filter}
       setFilter={setFilter}
       categoryFilter={categoryFilter}
       setCategoryFilter={setCategoryFilter}
       resetFilters={resetFilters}
       setModal={setModal}
       setDetailProduct={setDetailProduct}
       setEditingProduct={setEditingProduct}
      />
     )}
     {page === 'Barang Masuk' && <StockPage type="in" products={products} recordTransaction={recordTransaction} notify={notify} go={go} />}
     {page === 'Barang Keluar' && <StockPage type="out" products={products} recordTransaction={recordTransaction} notify={notify} go={go} />}
     {page === 'Stock Opname' && <StockOpname products={products} applyAdjustment={applyStockOpnameAdjustment} notify={notify} />}
     {page === 'Peringatan Restock' && (
      <Restock
       products={products}
       low={low}
       restockRequests={restockRequests}
       onRestockAction={handleRestockAction}
       onCancelRestock={handleCancelRestock}
       onRestoreRestock={handleRestoreRestock}
       notify={notify}
      />
     )}
     {page === 'Pemasok' && <Suppliers suppliers={suppliers} products={products} setModal={setModal} setDetailSupplier={setDetailSupplier} notify={notify} />}
     {page === 'Mutasi Stok' && <Mutations mutations={mutations} notify={notify} />}
     {page === 'Laporan' && <Reports products={products} setExportPreview={setExportPreview} notify={notify} />}
     {page === 'Akun Owner' && <OwnerAccountPage userProfile={userProfile} setModal={setModal} onLogout={() => setModal('logout_confirm')} notify={notify} />}
    </div>

    <footer className="footer">
     <span>© 2026 Sakila Inventory System · Toko Hijab Sakila Kab. Bogor</span>
     <span><i></i> Akses Khusus Pemilik (Owner: Sakila Putri)</span>
    </footer>
   </main>

   {/* Modal Tambah Produk Baru */}
   {modal === 'product' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form className="modal" onSubmit={addProduct} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">MASTER DATA</span>
        <h2>Tambah varian baru</h2>
        <p>Lengkapi informasi varian kerudung untuk dicatat ke inventaris lokal.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama produk
        <input required name="name" placeholder="Contoh: Voal Premium Silk" />
       </label>
       <label className="field">
        Kategori
        <select name="category">
         <option>Daily Wear</option>
         <option>Premium</option>
         <option>Instant</option>
        </select>
       </label>
       <label className="field">
        Jenis bahan
        <select name="material">
         <option>Voal</option>
         <option>Ceruty</option>
         <option>Jersey</option>
         <option>Paris</option>
        </select>
       </label>
       <label className="field">
        Model kerudung
        <select name="model">
         <option>Segi empat</option>
         <option>Pashmina</option>
         <option>Instan</option>
        </select>
       </label>
       <label className="field">
        Warna / motif
        <input required name="color" placeholder="Contoh: Dusty Rose" />
       </label>
       <label className="field">
        Ukuran dimensi
        <input name="size" placeholder="115 × 115 cm" defaultValue="115 × 115 cm" />
       </label>
       <label className="field">
        Pemasok utama
        <select name="supplier">
         {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
       </label>
       <label className="field">
        Stok awal (unit)
        <input type="number" min="0" name="stock" defaultValue="20" />
       </label>
       <label className="field">
        Batas minimum (Safety Stock)
        <input type="number" min="0" name="min" defaultValue="10" />
       </label>
       <label className="field full">
        Harga satuan (Rp)
        <input type="number" min="0" name="price" placeholder="28000" defaultValue="28000" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Plus size={16} /> Simpan produk</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Tambah Pemasok Baru */}
   {modal === 'edit_product' && editingProduct && (
    <div className="modal-backdrop" onClick={() => { setModal(''); setEditingProduct(null); }}>
     <form className="modal" onSubmit={updateProduct} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">EDIT MASTER DATA</span>
        <h2>Edit varian produk</h2>
        <p>Perbarui informasi spesifikasi atau batas safety stock untuk SKU: <code>{editingProduct.sku}</code></p>
       </div>
       <button type="button" className="icon-btn" onClick={() => { setModal(''); setEditingProduct(null); }}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama produk
        <input required name="name" defaultValue={editingProduct.name} placeholder="Nama produk kerudung" />
       </label>
       <label className="field">
        Kategori
        <select name="category" defaultValue={editingProduct.category}>
         <option value="Daily Wear">Daily Wear</option>
         <option value="Premium">Premium</option>
         <option value="Instant">Instant</option>
        </select>
       </label>
       <label className="field">
        Jenis bahan
        <select name="material" defaultValue={editingProduct.material}>
         <option value="Voal">Voal</option>
         <option value="Ceruty">Ceruty</option>
         <option value="Jersey">Jersey</option>
         <option value="Paris">Paris</option>
        </select>
       </label>
       <label className="field">
        Model kerudung
        <select name="model" defaultValue={editingProduct.model}>
         <option value="Segi empat">Segi empat</option>
         <option value="Pashmina">Pashmina</option>
         <option value="Instan">Instan</option>
        </select>
       </label>
       <label className="field">
        Warna / motif
        <input required name="color" defaultValue={editingProduct.color} placeholder="Contoh: Dusty Rose" />
       </label>
       <label className="field">
        Ukuran dimensi
        <input name="size" defaultValue={editingProduct.size} placeholder="115 × 115 cm" />
       </label>
       <label className="field">
        Pemasok utama
        <select name="supplier" defaultValue={editingProduct.supplier}>
         {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
       </label>
       <label className="field">
        Stok saat ini (unit)
        <input type="number" min="0" name="stock" defaultValue={editingProduct.stock} />
       </label>
       <label className="field">
        Batas minimum (Safety Stock)
        <input type="number" min="0" name="min" defaultValue={editingProduct.min} />
       </label>
       <label className="field full">
        Harga satuan (Rp)
        <input type="number" min="0" name="price" defaultValue={editingProduct.price} placeholder="28000" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => { setModal(''); setEditingProduct(null); }}>Batal</button>
       <button className="btn btn-primary" type="submit"><Check size={16} /> Simpan perubahan</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Tambah Pemasok Baru */}
   {modal === 'supplier' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form className="modal" onSubmit={addSupplier} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">DIREKTORI REKANAN</span>
        <h2>Tambah pemasok baru</h2>
        <p>Lengkapi profil rekanan pemasok bahan kerudung.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama pemasok / perusahaan
        <input required name="name" placeholder="Contoh: CV Makmur Tekstil Bogor" />
       </label>
       <label className="field full">
        Komoditas bahan yang dipasok
        <input name="categories" placeholder="Contoh: Voal Ultrafine, Ceruty" />
       </label>
       <label className="field">
        Nomor kontak / WhatsApp
        <input name="phone" placeholder="0812-xxxx-xxxx" defaultValue="0812-8921-3344" />
       </label>
       <label className="field">
        Alamat email
        <input type="email" name="email" placeholder="kontak@pemasok.id" defaultValue="sales@pemasok.id" />
       </label>
       <label className="field full">
        Alamat gudang / kantor
        <textarea name="address" rows="2" placeholder="Jl. Raya Tajur, Bogor..." defaultValue="Kawasan Industri Bogor, Jawa Barat"></textarea>
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Plus size={16} /> Simpan pemasok</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Detail Produk Varian */}
   {detailProduct && (
    <div className="modal-backdrop" onClick={() => setDetailProduct(null)}>
     <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">DETAIL MASTER PRODUK</span>
        <h2>{detailProduct.name}</h2>
        <p>{detailProduct.variant}</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setDetailProduct(null)}><X size={18} /></button>
      </div>
      <div className="detail-hero">
       <div className="product-thumb large" style={{ background: detailProduct.tone }}><span></span></div>
       <div className="detail-hero-info">
        <h3>{detailProduct.name}</h3>
        <p>{detailProduct.variant} — {detailProduct.size}</p>
        <div className="detail-badges">
         <span className="category-pill">{detailProduct.category}</span>
         <Status stock={detailProduct.stock} min={detailProduct.min} />
        </div>
       </div>
       <div className="barcode-box">
        <div className="barcode-lines">
         <span style={{ width: '2px' }}></span><span style={{ width: '3px' }}></span><span style={{ width: '1px' }}></span>
         <span style={{ width: '4px' }}></span><span style={{ width: '2px' }}></span><span style={{ width: '3px' }}></span>
         <span style={{ width: '2px' }}></span><span style={{ width: '1px' }}></span><span style={{ width: '3px' }}></span>
        </div>
        <code>{detailProduct.sku}</code>
       </div>
      </div>
      <div className="detail-specs">
       <div className="spec-item"><small>Jenis Bahan</small><strong>{detailProduct.material}</strong></div>
       <div className="spec-item"><small>Model Kerudung</small><strong>{detailProduct.model}</strong></div>
       <div className="spec-item"><small>Warna / Motif</small><strong>{detailProduct.color}</strong></div>
       <div className="spec-item"><small>Ukuran Dimensi</small><strong>{detailProduct.size}</strong></div>
       <div className="spec-item"><small>Pemasok Utama</small><strong>{detailProduct.supplier}</strong></div>
       <div className="spec-item"><small>Harga Satuan</small><strong>{money(detailProduct.price)}</strong></div>
       <div className="spec-item">
        <small>Stok On-Hand</small>
        <strong className={detailProduct.stock <= detailProduct.min ? 'negative' : 'positive'}>{detailProduct.stock} unit</strong>
       </div>
       <div className="spec-item"><small>Safety Stock</small><strong>{detailProduct.min} unit</strong></div>
       <div className="spec-item">
        <small>Status Kritis</small>
        <strong>{detailProduct.stock <= detailProduct.min ? 'Perlu Restock Segera' : 'Persediaan Aman'}</strong>
       </div>
       <div className="spec-item"><small>Estimasi Nilai Persediaan</small><strong>{money(detailProduct.stock * detailProduct.price)}</strong></div>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setDetailProduct(null)}>Tutup</button>
       <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
         const p = detailProduct;
         setDetailProduct(null);
         setEditingProduct(p);
         setModal('edit_product');
        }}
       >
        <Pencil size={14} /> Edit varian
       </button>
       <button className="btn btn-primary" onClick={() => {
        const sku = detailProduct.sku;
        setDetailProduct(null);
        go('Barang Masuk');
        notify(`Beralih ke pencatatan transaksi untuk ${sku}`);
       }}>
        <ArrowDownToLine size={15} /> Catat barang masuk
       </button>
      </div>
     </div>
    </div>
   )}

   {/* Modal Detail Pemasok */}
   {detailSupplier && (
    <div className="modal-backdrop" onClick={() => setDetailSupplier(null)}>
     <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">PROFIL PEMASOK</span>
        <h2>{detailSupplier.name}</h2>
        <p>Informasi kemitraan pengadaan bahan kerudung.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setDetailSupplier(null)}><X size={18} /></button>
      </div>
      <div className="supplier-products">
       <small>Spesialisasi Bahan</small>
       <span>{detailSupplier.categories}</span>
      </div>
      <div className="supplier-meta"><Phone size={15} /> <strong>{detailSupplier.phone}</strong></div>
      <div className="supplier-meta"><Mail size={15} /> <strong>{detailSupplier.email}</strong></div>
      <div className="supplier-meta"><MapPin size={15} /> <span>{detailSupplier.address}</span></div>
      <div className="supplier-addr">
       <strong>Varian yang dipasok oleh rekanan ini:</strong>
       <ul style={{ paddingLeft: '18px', margin: '8px 0 0' }}>
        {products.filter(p => p.supplier === detailSupplier.name).map(p => (
         <li key={p.sku} style={{ margin: '4px 0' }}>{p.name} — {p.variant} ({p.stock} unit)</li>
        ))}
        {products.filter(p => p.supplier === detailSupplier.name).length === 0 && (
         <li className="muted">Belum ada varian produk aktif yang dikaitkan.</li>
        )}
       </ul>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary full-btn" onClick={() => setDetailSupplier(null)}>Tutup pratinjau</button>
      </div>
     </div>
    </div>
   )}

   {/* Modal Pratinjau Ekspor Demo */}
   {exportPreview && (
    <div className="modal-backdrop" onClick={() => setExportPreview(null)}>
     <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">PRATINJAU DOKUMEN CETAK</span>
        <h2>{exportPreview.title}</h2>
        <p>Format demo: {exportPreview.format} · Dihasilkan otomatis oleh sistem.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setExportPreview(null)}><X size={18} /></button>
      </div>
      <div className="export-modal-preview">
       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div><strong>Toko Hijab Sakila Kab. Bogor</strong><br /><small className="muted">Laporan Persediaan & Mutasi Stok</small></div>
        <div style={{ textAlign: 'right' }}><strong>Tanggal: 23 Okt 2026</strong><br /><small className="muted">Petugas: {userProfile.name} (Owner)</small></div>
       </div>
       <table className="export-preview-table">
        <thead>
         <tr>
          <th>SKU</th>
          <th>PRODUK</th>
          <th>STOK</th>
          <th>SAFETY</th>
          <th>STATUS</th>
         </tr>
        </thead>
        <tbody>
         {products.slice(0, 5).map(p => (
          <tr key={p.sku}>
           <td><code>{p.sku}</code></td>
           <td>{p.name} - {p.variant}</td>
           <td>{p.stock} unit</td>
           <td>{p.min} unit</td>
           <td>{p.stock <= p.min ? 'Menipis' : 'Aman'}</td>
          </tr>
         ))}
        </tbody>
       </table>
      </div>
      <div className="info-note">
       <AlertTriangle size={16} />
       <span>Pemberitahuan: Ekspor PDF/XLSX komprehensif dengan tanda tangan digital dan template resmi akan diaktifkan setelah integrasi backend Laravel tersedia.</span>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setExportPreview(null)}>Tutup</button>
       <button className="btn btn-primary" onClick={() => {
        setExportPreview(null);
        notify(`Dokumen ${exportPreview.title} disiapkan dalam antrean unduhan (demo)`);
       }}>
        <Download size={15} /> Unduh demo
       </button>
      </div>
     </div>
    </div>
   )}

   {/* Modal Edit Profil Pengguna */}
   {modal === 'edit_profile' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form
      className="modal"
      onSubmit={(e) => {
       e.preventDefault();
       const f = new FormData(e.currentTarget);
       const name = f.get('name')?.toString().trim();
       const email = f.get('email')?.toString().trim();
       const phone = f.get('phone')?.toString().trim();
       const storeName = f.get('storeName')?.toString().trim();
       if (!name) { notify('Nama lengkap tidak boleh kosong'); return; }
       setUserProfile({ ...userProfile, name, email, phone, storeName });
       setModal('');
       notify(`Profil pengguna "${name}" berhasil diperbarui (demo in-memory)`);
      }}
      onClick={e => e.stopPropagation()}
     >
      <div className="modal-head">
       <div>
        <span className="eyebrow">AKUN PENGGUNA</span>
        <h2>Edit profil Owner</h2>
        <p>Perbarui identitas profil untuk sesi aktif sistem inventaris.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama lengkap pemilik
        <input required name="name" defaultValue={userProfile.name} placeholder="Nama lengkap" />
       </label>
       <label className="field full">
        Alamat email resmi
        <input required type="email" name="email" defaultValue={userProfile.email} placeholder="nama@hijabsakila.id" />
       </label>
       <label className="field">
        Nomor telepon / WA
        <input name="phone" defaultValue={userProfile.phone} placeholder="0812-xxxx-xxxx" />
       </label>
       <label className="field">
        Peran sistem
        <input readOnly value="Owner (Pemilik Toko)" style={{ background: '#FAF0F2', color: '#7D4D56' }} />
       </label>
       <label className="field full">
        Nama toko / unit usaha
        <input name="storeName" defaultValue={userProfile.storeName} placeholder="Toko Hijab Sakila" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit"><Check size={16} /> Simpan perubahan</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Konfirmasi Logout */}
   {modal === 'logout_confirm' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow" style={{ color: '#D47B6A' }}>KEAMANAN SESI</span>
        <h2>Keluar dari sistem?</h2>
        <p>Apakah Anda yakin ingin mengakhiri sesi kerja inventaris?</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="info-note" style={{ background: '#FFF0ED', color: '#B55A48', borderColor: '#F5D6DA' }}>
       <AlertTriangle size={16} />
       <span>
        Anda akan diarahkan kembali ke halaman login. Data perubahan sesi ini disimpan in-memory selama peramban terbuka.
       </span>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button
        className="btn btn-primary"
        style={{ background: '#D47B6A', borderColor: '#D47B6A' }}
        onClick={() => {
         setModal('');
         setIsLoggedIn(false);
         notify('Anda telah logout dari sistem. Silakan masuk kembali jika diperlukan.');
        }}
       >
        <LogOut size={15} /> Ya, keluar sistem
       </button>
      </div>
     </div>
    </div>
   )}

   {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
  </div>
 );
}

function LoginPage({ onLogin, userProfile, notify }) {
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [remember, setRemember] = useState(true);
 const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

 const handleSubmit = (e) => {
  e.preventDefault();
  if (email.trim().toLowerCase() !== (userProfile.email || 'sakila@hijabsakila.id').toLowerCase()) {
   setFeedback({ type: 'error', text: 'Email akun pemilik tidak terdaftar' });
   if (notify) notify('Email akun pemilik tidak terdaftar');
   return;
  }
  if (password === 'sakila2026') {
   setFeedback({ type: 'success', text: 'password sesuai' });
   if (notify) notify('password sesuai');
   setTimeout(() => {
    onLogin();
   }, 500);
  } else {
   setFeedback({ type: 'error', text: 'password tidak sesuai' });
   if (notify) notify('password tidak sesuai');
  }
 };

 return (
  <div className="login-screen">
   {/* Background Gambar Kerudung (Kiri) & Orang Pakai Kerudung (Kanan) */}
   <div className="login-bg-split">
    <div className="login-bg-pane bg-kerudung" style={{ backgroundImage: "url('/macam-kerudung.jpg')" }}></div>
    <div className="login-bg-pane bg-model" style={{ backgroundImage: "url('/bg-hijab.jpg')" }}></div>
    <div className="login-bg-overlay"></div>
   </div>

   <div className="login-blob-1"></div>
   <div className="login-blob-2"></div>

   {/* Form Masuk ke Sistem Bersih Tepat di Tengah */}
   <div className="login-card">
    <div className="login-header">
     <div className="login-brand">
      <div className="brand-mark">
       <span></span><span></span><span></span>
      </div>
      <div>
       <div className="brand-name" style={{ textAlign: 'left' }}>sakila<span>.</span></div>
       <div className="brand-sub" style={{ textAlign: 'left' }}>INVENTORY SYSTEM</div>
      </div>
     </div>
     <h1 className="login-title">Masuk ke Sistem</h1>
     <p className="login-subtitle">
      Sistem Informasi Manajemen Persediaan Kerudung Toko Hijab Sakila Kab. Bogor
     </p>
     <div className="login-badge">
      <ShieldCheck size={13} />
      <span>Khusus Akses Pemilik (Owner)</span>
     </div>
    </div>

    <form className="login-form" onSubmit={handleSubmit}>
     <label className="field">
      Email Akun Pemilik
      <input
       type="email"
       required
       value={email}
       onChange={e => {
        setEmail(e.target.value);
        if (feedback) setFeedback(null);
       }}
       placeholder="Masukkan email akun pemilik"
      />
     </label>

     <label className="field">
      Kata Sandi
      <div className="password-input-wrap">
       <input
        type={showPassword ? 'text' : 'password'}
        required
        value={password}
        onChange={e => {
         setPassword(e.target.value);
         if (feedback) setFeedback(null);
        }}
        placeholder="Masukkan kata sandi"
        className={feedback?.type === 'error' ? 'input-error' : feedback?.type === 'success' ? 'input-success' : ''}
       />
       <button
        type="button"
        className="password-toggle-btn"
        onClick={() => setShowPassword(!showPassword)}
        tabIndex={-1}
        title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
       >
        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
       </button>
      </div>
      {feedback && (
       <div className={`auth-feedback-inline ${feedback.type}`}>
        {feedback.type === 'success' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
        <span>{feedback.text}</span>
       </div>
      )}
     </label>

     <div className="login-extra">
      <label className="login-remember">
       <input
        type="checkbox"
        checked={remember}
        onChange={e => setRemember(e.target.checked)}
       />
       <span>Ingat saya di perangkat ini</span>
      </label>
      <span className="muted" style={{ fontSize: '10px' }}>Toko Hijab Sakila</span>
     </div>

     <button className="btn btn-primary full-btn" type="submit" style={{ height: '42px', fontSize: '12px' }}>
      <Check size={16} /> Masuk ke Sistem
     </button>
    </form>

    <div className="login-footer-text">
     <span>© 2026 Toko Hijab Sakila · Akses Eksklusif Pemilik (Owner)</span>
    </div>
   </div>
  </div>
 );
}

function PageHeading({ eyebrow, title, desc, action, icon: Icon = Plus, onAction }) {
 return (
  <div className="page-heading">
   <div>
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>
    <p>{desc}</p>
   </div>
   {action && (
    <button className="btn btn-primary" onClick={onAction}>
     {Icon && <Icon size={16} />} {action}
    </button>
   )}
  </div>
 );
}

function Stat({ label, value, sub, icon: Icon, tone = 'teal', trend }) {
 return (
  <div className="stat-card">
   <div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></div>
   <div className="stat-label">{label}</div>
   <div className="stat-value">{value}</div>
   <div className="stat-foot">
    {trend && <span className={`trend ${trend.startsWith('-') ? 'down' : ''}`}><ArrowUpRight size={13} />{trend}</span>}
    <span>{sub}</span>
   </div>
  </div>
 );
}

function Dashboard({ products, low, go, notify, setDetailProduct, setEditingProduct, setModal }) {
 const total = products.reduce((s, p) => s + p.stock, 0);
 return (
  <>
   <PageHeading
    eyebrow="RINGKASAN INVENTARIS"
    title="Selamat datang kembali 👋"
    desc="Berikut ringkasan kondisi persediaan Toko Hijab Sakila hari ini."
    action="Catat barang masuk"
    icon={Plus}
    onAction={() => go('Barang Masuk')}
   />
   <div className="date-chip"><CalendarDays size={15} /> Kamis, 23 Oktober 2026 <span>•</span> Data inventaris aktif</div>
   <div className="stats-grid">
    <Stat label="Total unit stok" value={total.toLocaleString('id-ID')} sub="Unit dari semua varian" icon={Boxes} tone="teal" trend="8,2%" />
    <Stat label="Varian produk" value={products.length.toString().padStart(2, '0')} sub="SKU terdaftar" icon={Package} tone="blue" trend="2 varian" />
    <Stat label="Stok menipis" value={low.length.toString().padStart(2, '0')} sub="Perlu ditindaklanjuti" icon={AlertTriangle} tone="amber" />
    <Stat label="Estimasi nilai stok" value={money(products.reduce((s, p) => s + p.stock * p.price, 0))} sub="Berdasarkan harga satuan" icon={ShoppingBasket} tone="purple" />
   </div>

   <div className="dashboard-grid">
    <section className="panel chart-panel">
     <div className="panel-heading">
      <div>
       <h3>Pergerakan stok</h3>
       <p>Aktivitas barang masuk dan keluar selama 7 hari</p>
      </div>
      <button className="select-small" onClick={() => notify('Rentang tanggal demo: 7 hari terakhir')}>7 hari terakhir <ChevronDown size={14} /></button>
     </div>
     <div className="chart-legend">
      <span><i className="legend-dot masuk"></i>Barang masuk</span>
      <span><i className="legend-dot keluar"></i>Barang keluar</span>
     </div>
     <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
       <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
         <linearGradient id="fillIn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C97A86" stopOpacity={0.17} />
          <stop offset="95%" stopColor="#C97A86" stopOpacity={0} />
         </linearGradient>
         <linearGradient id="fillOut" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4A07A" stopOpacity={0.16} />
          <stop offset="95%" stopColor="#F4A07A" stopOpacity={0} />
         </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf1ef" />
        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 11 }} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 11 }} />
        <Tooltip contentStyle={{ border: '1px solid #EDE0DB', borderRadius: 12, fontSize: 12, boxShadow: '0 8px 24px #3D2C2C0a' }} />
        <Area type="monotone" dataKey="masuk" name="Barang masuk" stroke="#C97A86" strokeWidth={2.5} fill="url(#fillIn)" />
        <Area type="monotone" dataKey="keluar" name="Barang keluar" stroke="#F4A07A" strokeWidth={2.5} fill="url(#fillOut)" />
       </AreaChart>
      </ResponsiveContainer>
     </div>
    </section>

    <section className="panel alert-panel">
     <div className="panel-heading">
      <div>
       <h3>Perlu restock <span className="tiny-count">{low.length}</span></h3>
       <p>Varian di bawah batas minimum</p>
      </div>
      <button className="text-link" onClick={() => go('Peringatan Restock')}>Lihat semua <ArrowUpRight size={14} /></button>
     </div>
     <div className="alert-list">
      {low.slice(0, 4).map(p => (
       <div className="alert-row" key={p.sku}>
        <div className="product-thumb" style={{ background: p.tone }}><span></span></div>
        <div className="alert-product">
         <strong>{p.name}</strong>
         <small>{p.variant}</small>
         <div className="stock-track"><span style={{ width: Math.max(8, (p.stock / p.min) * 100) + '%' }}></span></div>
        </div>
        <div className="alert-qty">
         <strong>{p.stock} <small>unit</small></strong>
         <span>Min. {p.min}</span>
        </div>
       </div>
      ))}
     </div>
     <button className="btn btn-soft full-btn" onClick={() => go('Peringatan Restock')}>
      Kelola kebutuhan restock <ArrowUpRight size={15} />
     </button>
    </section>
   </div>

   <section className="panel table-panel">
    <div className="panel-heading">
     <div>
      <h3>Produk terbaru</h3>
      <p>Ringkasan persediaan per varian</p>
     </div>
     <button className="text-link" onClick={() => go('Produk & Varian')}>Lihat katalog <ArrowUpRight size={14} /></button>
    </div>
    <ProductTable products={products.slice(0, 5)} onDetail={setDetailProduct} onEdit={(p) => { setEditingProduct(p); setModal('edit_product'); }} />
   </section>
  </>
 );
}

function ProductTable({ products, onDetail, onEdit }) {
 return (
  <div className="table-scroll">
   <table>
    <thead>
     <tr>
      <th>PRODUK</th>
      <th>SKU</th>
      <th>KATEGORI</th>
      <th>BAHAN & MODEL</th>
      <th>STOK</th>
      <th>BATAS MIN.</th>
      <th>STATUS</th>
      <th>HARGA</th>
      <th>AKSI</th>
     </tr>
    </thead>
    <tbody>
     {products.map(p => (
      <tr key={p.sku}>
       <td>
        <div className="table-product">
         <div className="product-thumb small" style={{ background: p.tone }}><span></span></div>
         <div>
          <strong>{p.name}</strong>
          <small>{p.variant}</small>
         </div>
        </div>
       </td>
       <td><code>{p.sku}</code></td>
       <td><span className="category-pill">{p.category}</span></td>
       <td>{p.material} · {p.model}</td>
       <td><strong>{p.stock}</strong> <span className="muted">unit</span></td>
       <td>{p.min} unit</td>
       <td><Status stock={p.stock} min={p.min} /></td>
       <td>{money(p.price)}</td>
       <td>
        <div className="table-actions">
         <button className="icon-btn" title="Lihat detail spesifikasi" onClick={() => onDetail && onDetail(p)}>
          <Eye size={15} />
         </button>
         <button className="icon-btn edit-btn" title="Edit varian produk" onClick={() => onEdit && onEdit(p)}>
          <Pencil size={15} />
         </button>
        </div>
       </td>
      </tr>
     ))}
    </tbody>
   </table>
   {products.length === 0 && <div className="empty-state">Produk tidak ditemukan. Coba sesuaikan kata kunci atau filter.</div>}
  </div>
 );
}

function Status({ stock, min }) {
 return stock <= min ? (
  <span className="status status-low"><i />Stok menipis</span>
 ) : (
  <span className="status status-ok"><i />Stok aman</span>
 );
}

function Products({ products, query, setQuery, filter, setFilter, categoryFilter, setCategoryFilter, resetFilters, setModal, setDetailProduct, setEditingProduct }) {
 return (
  <>
   <PageHeading
    eyebrow="KATALOG INVENTARIS"
    title="Produk & varian"
    desc="Kelola katalog kerudung, SKU, atribut varian, dan batas minimum stok."
    action="Tambah varian"
    onAction={() => setModal('product')}
   />
   <div className="stats-strip">
    <div><Package size={17} /><span>Total SKU</span><strong>{products.length}</strong></div>
    <div><CheckCircle2 size={17} /><span>Stok aman</span><strong>{products.filter(p => p.stock > p.min).length}</strong></div>
    <div><AlertTriangle size={17} /><span>Stok menipis</span><strong>{products.filter(p => p.stock <= p.min).length}</strong></div>
   </div>
   <section className="panel table-panel">
    <div className="toolbar">
     <div className="search-field">
      <Search size={16} />
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari nama, SKU, bahan, warna..." />
     </div>
     <div className="toolbar-actions">
      <select className="filter-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} title="Filter Kategori">
       <option value="Semua">Semua Kategori</option>
       <option value="Daily Wear">Daily Wear</option>
       <option value="Premium">Premium</option>
       <option value="Instant">Instant</option>
      </select>
      <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)} title="Filter Status Stok">
       <option value="Semua">Semua Stok</option>
       <option value="Stok menipis">Stok menipis (≤ Min)</option>
       <option value="Stok aman">Stok aman (&gt; Min)</option>
      </select>
      <button className="btn btn-secondary" onClick={resetFilters}><SlidersHorizontal size={15} /> Reset filter</button>
      <button
       className="icon-btn"
       onClick={() => {
        const blob = new Blob([['SKU,Nama,Varian,Kategori,Bahan,Model,Warna,Stok,Minimum,Harga,Pemasok', ...products.map(p => [p.sku, `"${p.name}"`, `"${p.variant}"`, p.category, p.material, p.model, p.color, p.stock, p.min, p.price, `"${p.supplier}"`].join(','))].join('\n')], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'katalog-sakila-demo.csv';
        a.click();
        URL.revokeObjectURL(a.href);
       }}
       title="Ekspor CSV Katalog"
      >
       <Download size={16} />
      </button>
     </div>
    </div>
    <ProductTable
     products={products}
     onDetail={setDetailProduct}
     onEdit={(p) => {
      setEditingProduct(p);
      setModal('edit_product');
     }}
    />
    <div className="table-bottom">
     <span>Menampilkan <strong>{products.length}</strong> varian produk</span>
     <span>Data prototipe lokal · disimpan in-memory sesi aktif</span>
    </div>
   </section>
  </>
 );
}

function StockPage({ type, products, recordTransaction, notify, go }) {
 const incoming = type === 'in';
 const [selected, setSelected] = useState(products[0]?.sku || '');
 const [qty, setQty] = useState(10);
 const [ref, setRef] = useState('');
 const [note, setNote] = useState('');

 const p = products.find(x => x.sku === selected) || products[0];

 const handleConfirm = (e) => {
  e.preventDefault();
  if (!p) return;
  const success = recordTransaction({
   type,
   sku: p.sku,
   qty: Number(qty),
   ref: ref.trim(),
   note: note.trim()
  });
  if (success) {
   setRef('');
   setNote('');
  }
 };

 return (
  <>
   <PageHeading
    eyebrow="OPERASIONAL INVENTARIS"
    title={incoming ? 'Barang masuk' : 'Barang keluar'}
    desc={incoming ? 'Catat penerimaan kerudung dari pemasok dan perbarui stok secara konsisten.' : 'Catat stok keluar untuk penjualan harian atau retur barang cacat.'}
    action="Riwayat mutasi"
    icon={Clock3}
    onAction={() => go('Mutasi Stok')}
   />
   <div className="operation-grid">
    <section className="panel operation-form">
     <div className="form-title">
      <div className={`large-icon ${incoming ? 'mint' : 'peach'}`}>
       {incoming ? <ArrowDownToLine size={21} /> : <ArrowUpFromLine size={21} />}
      </div>
      <div>
       <h3>Form barang {incoming ? 'masuk' : 'keluar'}</h3>
       <p>Pencatatan langsung oleh Pemilik (Owner)</p>
      </div>
     </div>
     <form onSubmit={handleConfirm}>
      <label className="field">
       Pilih varian kerudung
       <div className="select-wrap">
        <select value={selected} onChange={e => setSelected(e.target.value)}>
         {products.map(item => (
          <option key={item.sku} value={item.sku}>
           {item.name} — {item.variant} (Stok: {item.stock} unit)
          </option>
         ))}
        </select>
       </div>
      </label>
      <label className="field">
       Jumlah unit yang {incoming ? 'diterima' : 'dikeluarkan'}
       <input
        type="number"
        min="1"
        value={qty}
        onChange={e => setQty(Math.max(1, Number(e.target.value)))}
        required
       />
      </label>
      <label className="field">
       {incoming ? 'Nomor faktur / surat jalan pemasok' : 'Referensi penjualan / retur barang'}
       <input
        value={ref}
        onChange={e => setRef(e.target.value)}
        placeholder={incoming ? 'Contoh: INV-2026-081' : 'Contoh: TRX-2026-104'}
       />
      </label>
      <label className="field">
       Catatan transaksi
       <textarea
        value={note}
        onChange={e => setNote(e.target.value)}
        placeholder="Tambahkan keterangan operasional bila diperlukan..."
        rows="3"
       />
      </label>
      <div className="info-note">
       <AlertTriangle size={16} />
       <span>
        {incoming
         ? 'Stok sistem akan bertambah dan mutasi kronologis akan diperbarui seketika.'
         : 'Sistem memvalidasi stok tidak boleh menjadi negatif. Transaksi diverifikasi oleh Owner.'}
       </span>
      </div>
      <button className="btn btn-primary full-btn" type="submit">
       <Check size={16} /> Konfirmasi barang {incoming ? 'masuk' : 'keluar'}
      </button>
     </form>
    </section>

    <section className="panel side-info">
     <div className="panel-heading">
      <div>
       <h3>Ringkasan transaksi</h3>
       <p>Periksa kembali sebelum konfirmasi</p>
      </div>
      <ScanBarcode size={19} className="muted-icon" />
     </div>
     {p && (
      <>
       <div className="preview-product">
        <div className="product-thumb large" style={{ background: p.tone }}><span></span></div>
        <div>
         <strong>{p.name}</strong>
         <p>{p.variant}</p>
         <code>{p.sku}</code>
        </div>
       </div>
       <div className="summary-lines">
        <div><span>Stok saat ini</span><strong>{p.stock} unit</strong></div>
        <div><span>Kuantitas mutasi</span><strong>{incoming ? `+${qty}` : `-${qty}`} unit</strong></div>
        <div className="summary-result">
         <span>Stok setelah transaksi</span>
         <strong className={!incoming && qty > p.stock ? 'negative' : 'positive'}>
          {incoming ? p.stock + qty : Math.max(0, p.stock - qty)} unit
         </strong>
        </div>
       </div>
       {!incoming && qty > p.stock ? (
        <span className="status status-low" style={{ marginTop: '14px' }}>
         <i /> Stok tidak mencukupi (Maks. {p.stock})
        </span>
       ) : (
        <Status stock={incoming ? p.stock + qty : p.stock - qty} min={p.min} />
       )}
      </>
     )}
     <div className="side-tip">
      <strong><ScanBarcode size={15} /> Pencatatan Terintegrasi Owner</strong>
      <p>Seluruh transaksi inventaris langsung tercatat atas nama Sakila Putri (Owner).</p>
     </div>
    </section>
   </div>
  </>
 );
}

function StockOpname({ products, applyAdjustment, notify }) {
 const [counts, setCounts] = useState(Object.fromEntries(products.map(p => [p.sku, p.stock])));

 const diffs = useMemo(() => {
  return products.map(p => {
   const physical = Number(counts[p.sku] ?? p.stock);
   return { sku: p.sku, diff: physical - p.stock };
  });
 }, [products, counts]);

 const hasDifferences = diffs.some(d => d.diff !== 0);

 return (
  <>
   <PageHeading
    eyebrow="REKONSILIASI INVENTARIS"
    title="Stock opname"
    desc="Bandingkan jumlah stok fisik dengan catatan sistem dan dokumentasikan selisih."
    action={hasDifferences ? 'Terapkan penyesuaian' : 'Semua sesuai'}
    icon={Check}
    onAction={() => applyAdjustment(counts)}
   />
   <div className="notice-banner">
    <div><RefreshCw size={19} /></div>
    <p>
     <strong>Mode pemeriksaan fisik & rekonsiliasi oleh Owner</strong><br />
     Ubah angka pada kolom Stok Fisik. Tombol "Terapkan penyesuaian" akan menyinkronkan stok sistem dan mencatat selisih ke riwayat Mutasi Stok secara otomatis.
    </p>
    <span className="status status-neutral">Otorisasi Owner</span>
   </div>
   <section className="panel table-panel">
    <div className="panel-heading">
     <div>
      <h3>Daftar pemeriksaan varian</h3>
      <p>{products.length} varian kerudung terdaftar</p>
     </div>
     <div style={{ display: 'flex', gap: '8px' }}>
      <button className="btn btn-secondary" onClick={() => setCounts(Object.fromEntries(products.map(p => [p.sku, p.stock])))}>
       Reset hitung fisik
      </button>
      <button className="btn btn-primary" onClick={() => applyAdjustment(counts)}>
       <Check size={15} /> Terapkan penyesuaian
      </button>
     </div>
    </div>
    <div className="table-scroll">
     <table>
      <thead>
       <tr>
        <th>PRODUK</th>
        <th>SKU</th>
        <th>STOK SISTEM</th>
        <th>HASIL FISIK (INPUT)</th>
        <th>SELISIH</th>
        <th>STATUS REKONSILIASI</th>
       </tr>
      </thead>
      <tbody>
       {products.map(p => {
        const physical = Number(counts[p.sku] ?? p.stock);
        const diff = physical - p.stock;
        return (
         <tr key={p.sku}>
          <td>
           <div className="table-product">
            <div className="product-thumb small" style={{ background: p.tone }}><span></span></div>
            <div>
             <strong>{p.name}</strong>
             <small>{p.variant}</small>
            </div>
           </div>
          </td>
          <td><code>{p.sku}</code></td>
          <td>{p.stock} unit</td>
          <td>
           <input
            className="inline-number"
            type="number"
            min="0"
            value={counts[p.sku] ?? p.stock}
            onChange={e => setCounts({ ...counts, [p.sku]: Math.max(0, Number(e.target.value)) })}
           />
          </td>
          <td>
           <strong className={diff < 0 ? 'negative' : diff > 0 ? 'positive' : ''}>
            {diff > 0 ? `+${diff}` : diff} unit
           </strong>
          </td>
          <td>
           {diff === 0 ? (
            <span className="status status-ok"><i />Sesuai</span>
           ) : (
            <span className="status status-low"><i />Perlu penyesuaian</span>
           )}
          </td>
         </tr>
        );
       })}
      </tbody>
     </table>
    </div>
   </section>
  </>
 );
}

function Restock({ products, low, restockRequests, onRestockAction, onCancelRestock, onRestoreRestock, notify }) {
 const [restockFilter, setRestockFilter] = useState('all');

 const allCount = low.length;
 const actionNeededCount = low.filter(p => !restockRequests[p.sku] || restockRequests[p.sku]?.status === 'suggested').length;
 const approvedCount = low.filter(p => ['approved', 'ordered'].includes(restockRequests[p.sku]?.status)).length;
 const cancelledCount = low.filter(p => restockRequests[p.sku]?.status === 'cancelled').length;

 const displayedLow = useMemo(() => {
  if (restockFilter === 'action_needed') {
   return low.filter(p => !restockRequests[p.sku] || restockRequests[p.sku]?.status === 'suggested');
  }
  if (restockFilter === 'approved') {
   return low.filter(p => ['approved', 'ordered'].includes(restockRequests[p.sku]?.status));
  }
  if (restockFilter === 'cancelled') {
   return low.filter(p => restockRequests[p.sku]?.status === 'cancelled');
  }
  return low;
 }, [low, restockRequests, restockFilter]);

 return (
  <>
   <PageHeading
    eyebrow="PENGENDALIAN PERSEDIAAN"
    title="Peringatan restock"
    desc="Daftar varian yang mencapai atau berada di bawah batas minimum (Safety Stock)."
    action="Ekspor rekap restock"
    icon={Download}
    onAction={() => {
     const rows = [
      'SKU,Produk,Varian,Stok Saat Ini,Safety Stock,Rekomendasi Pesan,Pemasok,Prioritas,Status',
      ...displayedLow.map(p => {
       const req = restockRequests[p.sku];
       const st = req?.status || 'suggested';
       return [
        p.sku,
        `"${p.name}"`,
        `"${p.variant}"`,
        p.stock,
        p.min,
        Math.max(p.min * 2 - p.stock, p.min),
        `"${p.supplier}"`,
        p.stock <= p.min / 2 ? 'Tinggi' : 'Sedang',
        st
       ].join(',');
      })
     ];
     const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
     const a = document.createElement('a');
     a.href = URL.createObjectURL(blob);
     a.download = 'rekap-restock-sakila.csv';
     a.click();
     URL.revokeObjectURL(a.href);
     notify('Daftar kebutuhan restock berhasil diunduh dalam format CSV (demo)');
    }}
   />
   <div className="restock-summary">
    <div className="restock-summary-icon"><BellRing size={20} /></div>
    <div>
     <strong>{actionNeededCount + approvedCount} varian memerlukan perhatian pengadaan {cancelledCount > 0 && `(${cancelledCount} usulan dibatalkan)`}</strong>
     <p>Rumus rekomendasi: max(2 × safety stock − stok saat ini, safety stock). Otorisasi langsung oleh Pemilik Toko (Owner: Sakila Putri).</p>
    </div>
    <span className={`status ${actionNeededCount > 0 ? 'status-low' : 'status-ok'}`}>
     {actionNeededCount > 0 ? 'Perlu tindakan' : 'Terkendali'}
    </span>
   </div>

   <div className="tab-pill-group">
    <button className={`tab-pill ${restockFilter === 'all' ? 'active' : ''}`} onClick={() => setRestockFilter('all')}>
     Semua Item ({allCount})
    </button>
    <button className={`tab-pill ${restockFilter === 'action_needed' ? 'active' : ''}`} onClick={() => setRestockFilter('action_needed')}>
     Perlu Tindakan ({actionNeededCount})
    </button>
    <button className={`tab-pill ${restockFilter === 'approved' ? 'active' : ''}`} onClick={() => setRestockFilter('approved')}>
     Disetujui / PO ({approvedCount})
    </button>
    <button className={`tab-pill ${restockFilter === 'cancelled' ? 'active' : ''}`} onClick={() => setRestockFilter('cancelled')}>
     Dibatalkan ({cancelledCount})
    </button>
   </div>

   <section className="panel table-panel">
    <div className="panel-heading">
     <div>
      <h3>Daftar kebutuhan restock</h3>
      <p>Urutan prioritas berdasarkan rasio ketersediaan stok · Filter: {restockFilter === 'all' ? 'Semua' : restockFilter === 'action_needed' ? 'Perlu Tindakan' : restockFilter === 'approved' ? 'Disetujui/PO' : 'Dibatalkan'}</p>
     </div>
     <span className="status status-neutral">Otorisasi Owner</span>
    </div>
    <div className="table-scroll">
     <table>
      <thead>
       <tr>
        <th>PRODUK</th>
        <th>STOK SAAT INI</th>
        <th>SAFETY STOCK</th>
        <th>REKOMENDASI PESAN</th>
        <th>PEMASOK</th>
        <th>PRIORITAS</th>
        <th>STATUS PERSETUJUAN</th>
        <th>AKSI OWNER</th>
       </tr>
      </thead>
      <tbody>
       {displayedLow.map(p => {
        const req = restockRequests[p.sku];
        const isUrgent = p.stock <= p.min / 2;
        const recQty = Math.max(p.min * 2 - p.stock, p.min);
        const status = req?.status || 'suggested';
        return (
         <tr key={p.sku}>
          <td>
           <div className="table-product">
            <div className="product-thumb small" style={{ background: p.tone }}><span></span></div>
            <div>
             <strong>{p.name}</strong>
             <small>{p.variant}</small>
            </div>
           </div>
          </td>
          <td><strong className="negative">{p.stock} unit</strong></td>
          <td>{p.min} unit</td>
          <td><strong>{recQty} unit</strong></td>
          <td>{p.supplier}</td>
          <td>
           <span className={`priority ${isUrgent ? 'urgent' : 'medium'}`}>
            {isUrgent ? 'Tinggi' : 'Sedang'}
           </span>
          </td>
          <td>
           {status === 'suggested' ? (
            <span className="restock-pill suggested">Diusulkan Sistem</span>
           ) : status === 'approved' ? (
            <span className="restock-pill approved">Disetujui Owner</span>
           ) : status === 'ordered' ? (
            <span className="restock-pill ordered">Dipesan (PO)</span>
           ) : (
            <span className="restock-pill cancelled">
             <XCircle size={11} /> Dibatalkan Owner
            </span>
           )}
          </td>
          <td>
           <div className="restock-actions">
            {status === 'suggested' && (
             <>
              <button className="btn btn-small btn-primary" onClick={() => onRestockAction(p.sku)} title="Setujui pengadaan varian ini">
               <ShieldCheck size={14} /> Setujui
              </button>
              <button className="btn btn-small btn-cancel" onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan peringatan restock untuk varian ini">
               <XCircle size={13} /> Batalkan
              </button>
             </>
            )}
            {status === 'approved' && (
             <>
              <button className="btn btn-small btn-secondary" onClick={() => onRestockAction(p.sku)} title="Terbitkan Surat Pesanan (PO) ke pemasok">
               Terbitkan PO
              </button>
              <button className="btn btn-small btn-cancel" onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan persetujuan restock ini">
               <XCircle size={13} /> Batal
              </button>
             </>
            )}
            {status === 'ordered' && (
             <>
              <span className="status status-ok" style={{ fontSize: '9.5px', padding: '3px 8px' }}>
               <i /> PO Terbit
              </span>
              <button className="btn btn-small btn-cancel" onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan Purchase Order varian ini">
               <XCircle size={13} /> Batalkan PO
              </button>
             </>
            )}
            {status === 'cancelled' && (
             <button className="btn btn-small btn-restore" onClick={() => onRestoreRestock && onRestoreRestock(p.sku)} title="Kembalikan status restock ke usulan sistem">
              <RotateCcw size={13} /> Pulihkan usulan
             </button>
            )}
           </div>
          </td>
         </tr>
        );
       })}
      </tbody>
     </table>
     {displayedLow.length === 0 && (
      <div className="empty-state">
       {restockFilter === 'cancelled'
        ? 'Belum ada usulan restock yang dibatalkan.'
        : restockFilter === 'approved'
        ? 'Belum ada restock yang disetujui atau diterbitkan PO.'
        : restockFilter === 'action_needed'
        ? 'Semua usulan restock telah diproses atau dibatalkan.'
        : 'Alhamdulillah, seluruh stok berada di atas batas minimum.'}
      </div>
     )}
    </div>
    <div className="table-bottom">
     <span>Rekomendasi dihitung otomatis untuk menjaga ketersediaan barang.</span>
     <span>Menampilkan <strong>{displayedLow.length}</strong> dari {low.length} item</span>
    </div>
   </section>
   <div className="note-card">
    <AlertTriangle size={17} />
    <p>
     <strong>Notifikasi Gateway:</strong> Pengiriman pesan konfirmasi pengadaan via WhatsApp Gateway dan email supplier akan diintegrasikan pada backend Laravel.
    </p>
   </div>
  </>
 );
}

function Suppliers({ suppliers, products, setModal, setDetailSupplier, notify }) {
 return (
  <>
   <PageHeading
    eyebrow="JARINGAN PENGADAAN"
    title="Direktori pemasok"
    desc="Kelola kontak dan rekanan penyedia bahan kerudung Toko Hijab Sakila."
    action="Tambah pemasok"
    onAction={() => setModal('supplier')}
   />
   <div className="supplier-grid">
    {suppliers.map(s => {
     const countProducts = products.filter(p => p.supplier === s.name).length;
     return (
      <div className="panel supplier-card" key={s.id}>
       <div className="supplier-top">
        <div className="supplier-logo">{s.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>
        <span className="status status-ok"><i />{s.status}</span>
       </div>
       <h3>{s.name}</h3>
       <p className="supplier-cats">{s.categories}</p>
       <div className="supplier-contact">
        <div><Truck size={15} />{s.phone}</div>
        <div><span>@</span>{s.email}</div>
       </div>
       <div style={{ fontSize: '10px', color: '#9E8E89', marginBottom: '14px' }}>
        Memasok: <strong>{countProducts} varian produk</strong>
       </div>
       <button className="btn btn-secondary full-btn" onClick={() => setDetailSupplier(s)}>
        Lihat profil & katalog <ArrowUpRight size={15} />
       </button>
      </div>
     );
    })}
   </div>
  </>
 );
}

function Mutations({ mutations, notify }) {
 const [filterType, setFilterType] = useState('Semua');
 const [searchRef, setSearchRef] = useState('');

 const filteredMutations = useMemo(() => {
  return mutations.filter(m => {
   const matchType = filterType === 'Semua' || m.type === filterType;
   const matchSearch = (m.product + ' ' + m.sku + ' ' + m.ref + ' ' + m.officer + ' ' + m.note).toLowerCase().includes(searchRef.toLowerCase());
   return matchType && matchSearch;
  });
 }, [mutations, filterType, searchRef]);

 return (
  <>
   <PageHeading
    eyebrow="AUDIT PERSURATAN & LOG"
    title="Mutasi stok kronologis"
    desc="Riwayat pergerakan keluar-masuk barang dan penyesuaian opname secara berurutan."
    action="Ekspor mutasi"
    icon={Download}
    onAction={() => {
     const rows = [
      'Waktu,Jenis Transaksi,Produk,SKU,Perubahan,Petugas,Referensi,Catatan',
      ...filteredMutations.map(r => [
       `"${r.time}"`,
       r.type,
       `"${r.product}"`,
       r.sku,
       r.change,
       `"${r.officer}"`,
       r.ref,
       `"${r.note}"`
      ].join(','))
     ];
     const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
     const a = document.createElement('a');
     a.href = URL.createObjectURL(blob);
     a.download = 'riwayat-mutasi-sakila.csv';
     a.click();
     URL.revokeObjectURL(a.href);
     notify('Riwayat mutasi berhasil diekspor ke file CSV');
    }}
   />
   <section className="panel table-panel">
    <div className="toolbar">
     <div className="search-field">
      <Search size={16} />
      <input
       value={searchRef}
       onChange={e => setSearchRef(e.target.value)}
       placeholder="Cari referensi, produk, atau catatan..."
      />
     </div>
     <div className="toolbar-actions">
      <select className="filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
       <option value="Semua">Semua Transaksi</option>
       <option value="Barang masuk">Barang masuk</option>
       <option value="Barang keluar">Barang keluar</option>
       <option value="Stock opname">Stock opname</option>
      </select>
     </div>
    </div>
    <div className="table-scroll">
     <table>
      <thead>
       <tr>
        <th>WAKTU</th>
        <th>JENIS TRANSAKSI</th>
        <th>PRODUK</th>
        <th>SKU</th>
        <th>PERUBAHAN</th>
        <th>PETUGAS</th>
        <th>REFERENSI</th>
        <th>CATATAN</th>
       </tr>
      </thead>
      <tbody>
       {filteredMutations.map(r => (
        <tr key={r.id}>
         <td>{r.time}</td>
         <td>
          <span className={`movement-type ${r.type === 'Barang masuk' ? 'movement-in' : r.type === 'Barang keluar' ? 'movement-out' : 'movement-adjust'}`}>
           {r.type}
          </span>
         </td>
         <td><strong>{r.product}</strong></td>
         <td><code>{r.sku}</code></td>
         <td>
          <strong className={r.change > 0 ? 'positive' : 'negative'}>
           {r.change > 0 ? `+${r.change}` : r.change} unit
          </strong>
         </td>
         <td>{r.officer}</td>
         <td><code>{r.ref}</code></td>
         <td className="muted">{r.note}</td>
        </tr>
       ))}
      </tbody>
     </table>
     {filteredMutations.length === 0 && <div className="empty-state">Tidak ada mutasi yang cocok dengan kriteria pencarian.</div>}
    </div>
    <div className="table-bottom">
     <span>Menampilkan <strong>{filteredMutations.length}</strong> transaksi</span>
     <span>Riwayat terverifikasi oleh Sakila Putri (Owner)</span>
    </div>
   </section>
  </>
 );
}

function Reports({ products, setExportPreview, notify }) {
 const [period, setPeriod] = useState('6 Bulan');

 const dataMap = {
  '6 Bulan': [
   { month: 'Mei', masuk: 220, keluar: 180 },
   { month: 'Jun', masuk: 280, keluar: 210 },
   { month: 'Jul', masuk: 250, keluar: 240 },
   { month: 'Agu', masuk: 330, keluar: 260 },
   { month: 'Sep', masuk: 290, keluar: 310 },
   { month: 'Okt', masuk: 360, keluar: 275 }
  ],
  '3 Bulan': [
   { month: 'Agu', masuk: 330, keluar: 260 },
   { month: 'Sep', masuk: 290, keluar: 310 },
   { month: 'Okt', masuk: 360, keluar: 275 }
  ],
  'Bulan Ini': [
   { month: 'Mgg 1', masuk: 85, keluar: 65 },
   { month: 'Mgg 2', masuk: 95, keluar: 70 },
   { month: 'Mgg 3', masuk: 80, keluar: 60 },
   { month: 'Mgg 4', masuk: 100, keluar: 80 }
  ]
 };

 const currentData = dataMap[period] || dataMap['6 Bulan'];

 return (
  <>
   <PageHeading
    eyebrow="ANALISIS & PELAPORAN"
    title="Laporan persediaan"
    desc="Pantau pergerakan persediaan dan siapkan rekap operasional berkala."
    action="Pratinjau cetak"
    icon={Download}
    onAction={() => setExportPreview({ title: 'Laporan Rekapitulasi Inventaris', format: 'PDF / XLSX' })}
   />
   <div className="stats-grid report-stats">
    <Stat label="Barang masuk periode ini" value={`${currentData.reduce((s, x) => s + x.masuk, 0)} unit`} sub={`Total ${period}`} icon={ArrowDownToLine} tone="teal" />
    <Stat label="Barang keluar periode ini" value={`${currentData.reduce((s, x) => s + x.keluar, 0)} unit`} sub={`Total ${period}`} icon={ArrowUpFromLine} tone="blue" />
    <Stat label="Nilai persediaan saat ini" value={money(products.reduce((s, p) => s + p.stock * p.price, 0))} sub="Kalkulasi harga satuan" icon={ShoppingBasket} tone="purple" />
    <Stat label="Perlu restock" value={`${products.filter(p => p.stock <= p.min).length} varian`} sub="Berdasarkan safety stock" icon={AlertTriangle} tone="amber" />
   </div>
   <section className="panel report-chart">
    <div className="panel-heading">
     <div>
      <h3>Tren barang masuk & keluar</h3>
      <p>Data aktivitas inventaris Toko Hijab Sakila ({period})</p>
     </div>
     <select className="filter-select" value={period} onChange={e => { setPeriod(e.target.value); notify(`Periode laporan diubah: ${e.target.value}`); }}>
      <option value="6 Bulan">6 Bulan Terakhir</option>
      <option value="3 Bulan">3 Bulan Terakhir</option>
      <option value="Bulan Ini">Bulan Ini (Oktober)</option>
     </select>
    </div>
    <div className="report-chart-wrap">
     <ResponsiveContainer width="100%" height="100%">
      <BarChart data={currentData} margin={{ top: 12, right: 12, left: -12, bottom: 0 }} barGap={8}>
       <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf1ef" />
       <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 12 }} dy={9} />
       <YAxis axisLine={false} tickLine={false} tick={{ fill: '#879491', fontSize: 11 }} />
       <Tooltip contentStyle={{ border: '1px solid #EDE0DB', borderRadius: 12, fontSize: 12 }} />
       <Bar dataKey="masuk" name="Barang masuk" fill="#C97A86" radius={[5, 5, 0, 0]} />
       <Bar dataKey="keluar" name="Barang keluar" fill="#F4A07A" radius={[5, 5, 0, 0]} />
      </BarChart>
     </ResponsiveContainer>
    </div>
   </section>
   <div className="export-grid">
    {[
     ['Laporan stok', 'Ringkasan seluruh varian, stock on hand, dan safety stock', 'PDF / XLSX'],
     ['Laporan mutasi', 'Riwayat kronologis barang masuk, keluar, dan adjustment', 'PDF / XLSX'],
     ['Kebutuhan restock', 'Daftar prioritas pengadaan kerudung per pemasok', 'PDF / XLSX']
    ].map((x) => (
     <div className="panel export-card" key={x[0]}>
      <div className="export-icon"><FileSpreadsheet size={19} /></div>
      <h3>{x[0]}</h3>
      <p>{x[1]}</p>
      <button className="text-link" onClick={() => setExportPreview({ title: x[0], format: x[2] })}>
       Siapkan ekspor <ArrowUpRight size={14} />
      </button>
      <span className="export-format">{x[2]}</span>
     </div>
    ))}
   </div>
  </>
 );
}

function OwnerAccountPage({ userProfile, setModal, onLogout, notify }) {
 return (
  <>
   <PageHeading
    eyebrow="AKSES TUNGGAL SISTEM"
    title="Akun Pemilik (Owner)"
    desc="Identitas resmi dan wewenang penuh pengelola sistem persediaan Toko Hijab Sakila."
    action="Edit profil"
    icon={UserCog}
    onAction={() => setModal('edit_profile')}
   />
   <div className="notice-banner">
    <div><ShieldCheck size={20} /></div>
    <p>
     <strong>Sistem Dikonfigurasi Khusus Akses Pemilik (Owner)</strong><br />
     Seluruh modul, persetujuan pengadaan restock, penyesuaian stock opname, dan laporan keuangan persediaan dioperasikan langsung oleh Sakila Putri.
    </p>
    <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={onLogout}>
     <LogOut size={14} /> Logout
    </button>
   </div>

   <div className="role-grid">
    <div className="panel role-card">
     <div className="role-icon owner"><Users size={19} /></div>
     <h3>Profil Pemilik Toko</h3>
     <p style={{ marginBottom: '14px' }}>Informasi identitas dan kontak pemilik yang terdaftar pada sistem.</p>
     <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '11px', color: '#5A3B3B' }}>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Nama Lengkap</span><strong>{userProfile.name}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Email Resmi</span><strong>{userProfile.email}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Nomor Kontak / WhatsApp</span><strong>{userProfile.phone}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Unit Usaha</span><strong>{userProfile.storeName}</strong></div>
      <div><span className="muted" style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase' }}>Tingkat Hak Akses</span><span className="role-pill">Owner (Akses Penuh)</span></div>
     </div>
     <div style={{ marginTop: '20px' }}>
      <button className="btn btn-secondary full-btn" onClick={() => setModal('edit_profile')}>
       <UserCog size={15} /> Perbarui profil
      </button>
     </div>
    </div>

    <div className="panel role-card">
     <div className="role-icon owner" style={{ background: '#FAE8EC', color: '#A8606D' }}><Lock size={19} /></div>
     <h3>Hak Akses & Otorisasi Eksklusif</h3>
     <p>Hak wewenang pemilik dalam pengelolaan operasional persediaan kerudung:</p>
     <ul>
      <li><Check size={14} />Akses monitoring dashboard eksekutif & valuasi stok</li>
      <li><Check size={14} />Otorisasi langsung pengadaan dan pesanan restock (PO)</li>
      <li><Check size={14} />Penetapan batas minimum persediaan (Safety Stock)</li>
      <li><Check size={14} />Pencatatan dan verifikasi barang masuk dari pemasok</li>
      <li><Check size={14} />Pengendalian transaksi stok keluar dan penjualan</li>
      <li><Check size={14} />Rekonsiliasi dan penyesuaian hasil stock opname fisik</li>
      <li><Check size={14} />Unduh dan cetak rekap laporan persediaan berkala</li>
     </ul>
    </div>
   </div>
  </>
 );
}

createRoot(document.getElementById('root')).render(<App />);
