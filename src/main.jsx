import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
 LayoutDashboard, Package, ArrowDownToLine, ArrowUpFromLine, RefreshCw, BellRing, Truck,
 ChartNoAxesCombined, Users, Settings, Search, Bell, ChevronDown, Plus, Download,
 ArrowUpRight, ArrowDownRight, MoreHorizontal, AlertTriangle, CheckCircle2, Clock3, Boxes,
 ShoppingBasket, ScanBarcode, SlidersHorizontal, FileSpreadsheet, CalendarDays, Menu, X,
 CircleHelp, Command, Filter, Eye, EyeOff, Check, XCircle, ShieldCheck, FileText, Phone, Mail, MapPin, Sparkles,
 User, UserCog, LogOut, Lock, Store, Pencil, RotateCcw, Trash2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import './style.css';
import { api, checkHealth, TOKEN_KEY } from './api.js';

const ownerNav = [
 {section:'RINGKASAN',items:[['Dashboard',LayoutDashboard],['Produk & Varian',Package],['Barang Masuk',ArrowDownToLine],['Barang Keluar',ArrowUpFromLine]]},
 {section:'PENGELOLAAN',items:[['Stock Opname',RefreshCw],['Peringatan Restock',BellRing],['Pemasok',Truck],['Mutasi Stok',Boxes]]},
 {section:'ANALISIS',items:[['Laporan',ChartNoAxesCombined],['Akun Saya',Users]]}
];

const adminNav = [
 {section:'OPERASIONAL',items:[['Produk & Varian',Package],['Barang Masuk',ArrowDownToLine],['Barang Keluar',ArrowUpFromLine]]},
 {section:'GUDANG',items:[['Stock Opname',RefreshCw],['Peringatan Restock',BellRing],['Mutasi Stok',Boxes]]},
 {section:'RINGKASAN',items:[['Laporan',ChartNoAxesCombined],['Akun Saya',Users]]}
];

const productImages = {
  'Ceruty Babydoll': '/ceruty babydoll.jpg',
  Pashmina: '/pashmina.jpg',
  'instan bergo': '/instan bergo.jpeg',
  Instan: '/instan bergo.jpeg'
};
const isSakilaGoName = name => typeof name === 'string' && name.toLowerCase().includes('sakila go');
const isSakilaGoProduct = product => isSakilaGoName(product?.name);
const isSakilaSquareName = name => typeof name === 'string' && name.toLowerCase().includes('sakila square');
const isSakilaSquareProduct = product => isSakilaSquareName(product?.name);
const productImageFor = product => isSakilaSquareProduct(product)
 ? '/segi empat.jpg'
 : isSakilaGoProduct(product)
  ? '/instan bergo.jpeg'
  : product.image ?? productImages[product.model] ?? productImages[product.name] ?? '/macam-kerudung.jpg';

const money = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(n);
const localDateKey = date => [
 date.getFullYear(),
 String(date.getMonth() + 1).padStart(2, '0'),
 String(date.getDate()).padStart(2, '0')
].join('-');
const isOnLocalDate = (timestamp, date) => {
 const parsed = new Date(timestamp);
 return !Number.isNaN(parsed.getTime()) && localDateKey(parsed) === localDateKey(date);
};
const openWhatsAppMessage = message => window.open(
 `https://wa.me/6285723163866?text=${encodeURIComponent(message)}`,
 '_blank',
 'noopener,noreferrer'
);

const unwrap = result => result?.data;
const mapVariant = variant => ({
 ...variant,
 id: variant.variant_id,
 productId: variant.product_id,
 sku: variant.sku,
 name: variant.product_name,
 variant: `${variant.model_name || ''}${variant.model_name && variant.color_or_motif ? ' · ' : ''}${variant.color_or_motif || ''}`,
 material: variant.material_name || '',
 model: variant.model_name || '',
 color: variant.color_or_motif || '',
 size: variant.size_label || '',
 stock: Number(variant.stock_on_hand) || 0,
 min: Number(variant.safety_stock) || 0,
 price: Number(variant.unit_price) || 0,
 category: variant.category?.category_name || variant.category_name || '',
 categoryId: variant.category?.category_id || variant.category_id,
 supplier: variant.preferred_supplier?.supplier_name || variant.supplier_name || '',
 supplierId: variant.preferred_supplier?.supplier_id || variant.preferred_supplier_id || null,
 tone: variant.display_tone || '#F2F0E8'
});
const mapSupplier = supplier => ({
 id: supplier.supplier_id,
 name: supplier.supplier_name,
 categories: Array.isArray(supplier.categories) ? supplier.categories.join(', ') : supplier.categories || '',
 phone: supplier.phone || '',
 email: supplier.email || '',
 address: supplier.address || '',
 status: supplier.supplier_status === 'active' ? 'Aktif' : 'Nonaktif'
});
const mapMovement = movement => ({
 id: movement.movement_id || `${movement.transaction_id}-${movement.sku}-${movement.occurred_at}`,
 createdAt: movement.occurred_at,
 time: movement.occurred_at ? new Date(movement.occurred_at).toLocaleString('id-ID') : '-',
 type: movement.transaction_type === 'stock_in' ? 'Barang masuk' : movement.transaction_type === 'stock_out' ? 'Barang keluar' : 'Stock opname',
 product: movement.product_name || '',
 sku: movement.sku || '',
 change: Number(movement.stock_delta ?? (movement.transaction_type === 'stock_out' ? -movement.quantity : movement.quantity)) || 0,
 officer: movement.performed_by_name || '',
 ref: movement.reference_code || '',
 note: movement.notes || ''
});
const mapRestock = request => ({
 id: request.restock_request_id || request.request_id || null,
 status: ({
  pending_approval: 'approved',
  rejected: 'cancelled'
 })[request.request_status] || request.request_status || 'suggested',
 supplierId: request.supplier_id || null,
 quantity: Number(request.recommended_quantity) || 0,
 priority: request.priority || 'medium',
 cancelReason: request.reason || ''
});
const mapProfile = user => ({
 name: user.full_name || user.name || '',
 email: user.email || '',
 phone: user.phone || '',
 storeName: user.store_name || 'Toko Hijab Sakila Kab. Bogor',
 id: user.user_id || user.id,
 roleName: user.role_name || ''
});

const popularColors = [
 { name: 'Hitam', hex: '#1F2937' },
 { name: 'Putih', hex: '#FFFFFF' },
 { name: 'Cream', hex: '#F5E6D3' },
 { name: 'Mocca', hex: '#A68A73' },
 { name: 'Lilac', hex: '#C8A2C8' },
 { name: 'Dusty Pink', hex: '#DCAE96' },
 { name: 'Sage Green', hex: '#9CAF88' },
 { name: 'Olive', hex: '#6B705C' },
 { name: 'Navy', hex: '#1D3557' },
 { name: 'Maroon', hex: '#800020' }
];

function ColorSwatchField({ id, defaultValue = '', placeholder = 'Contoh: Dusty Rose' }) {
 const [color, setColor] = useState(defaultValue);
 const selectedColor = popularColors.find(item => item.name.toLowerCase() === color.trim().toLowerCase())?.name;

 return (
  <div className="field">
   <label htmlFor={id}>Warna / motif</label>
   <div className="color-field-control">
    <div className="color-swatches" role="group" aria-label="Pilihan warna populer">
     {popularColors.map(({ name, hex }) => {
      const active = selectedColor === name;
      return (
       <button
        key={name}
        type="button"
        className={`color-swatch${active ? ' active' : ''}`}
        style={{ backgroundColor: hex }}
        title={name}
        aria-label={name}
        aria-pressed={active}
        onClick={() => setColor(name)}
       />
      );
     })}
    </div>
    <input id={id} required name="color" value={color} onChange={event => setColor(event.target.value)} placeholder={placeholder} />
   </div>
  </div>
 );
}

function App(){
 const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(window.localStorage.getItem(TOKEN_KEY)));
 const [authLoading, setAuthLoading] = useState(() => Boolean(window.localStorage.getItem(TOKEN_KEY)));
 const [role, setRole] = useState('owner');
 const isAdmin = role === 'admin';
 const activeNav = isAdmin ? adminNav : ownerNav;
 const allowedPages = isAdmin
  ? ['Produk & Varian', 'Barang Masuk', 'Barang Keluar', 'Stock Opname', 'Peringatan Restock', 'Mutasi Stok', 'Laporan', 'Akun Saya']
  : ['Dashboard', 'Produk & Varian', 'Barang Masuk', 'Barang Keluar', 'Stock Opname', 'Peringatan Restock', 'Pemasok', 'Mutasi Stok', 'Laporan', 'Akun Saya'];
 const [page, setPage] = useState('Dashboard');
 const [products, setProducts] = useState([]);
 const [suppliers, setSuppliers] = useState([]);
 const [categories, setCategories] = useState([]);
 const [mutations, setMutations] = useState([]);
 const [restockRequests, setRestockRequests] = useState({});
 const [opnames, setOpnames] = useState([]);
 const [dashboardData, setDashboardData] = useState(null);
 const [reportData, setReportData] = useState(null);
 const [settingsData, setSettingsData] = useState(null);
 const [notifications, setNotifications] = useState([]);
 const [notificationsOpen, setNotificationsOpen] = useState(false);
 const [notificationsLoading, setNotificationsLoading] = useState(false);
 const [apiLoading, setApiLoading] = useState(false);
 const [apiError, setApiError] = useState('');
 const [saving, setSaving] = useState(false);
 const [reloadKey, setReloadKey] = useState(0);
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
  name: '',
  email: '',
  phone: '',
  storeName: 'Toko Hijab Sakila Kab. Bogor',
  id: null,
  roleName: ''
 });
 const activeProfile = userProfile;
 const [profileMenuOpen, setProfileMenuOpen] = useState(false);
 const [storeMenuOpen, setStoreMenuOpen] = useState(false);
 const searchInputRef = useRef(null);
 const profileMenuRef = useRef(null);
 const storeMenuRef = useRef(null);
 const notificationMenuRef = useRef(null);

 useEffect(() => {
  const handleUnauthorized = () => {
   setIsLoggedIn(false);
   setUserProfile({ name: '', email: '', phone: '', storeName: 'Toko Hijab Sakila Kab. Bogor', id: null, roleName: '' });
   setApiError('Sesi berakhir. Silakan login kembali.');
  };
  window.addEventListener('sakila:unauthorized', handleUnauthorized);
  return () => window.removeEventListener('sakila:unauthorized', handleUnauthorized);
 }, []);

 useEffect(() => {
  if (!window.localStorage.getItem(TOKEN_KEY)) {
   setAuthLoading(false);
   return;
  }
  let cancelled = false;
  api.auth.me()
   .then(result => {
    if (cancelled) return;
    const profile = mapProfile(unwrap(result));
    setUserProfile(profile);
    setRole(profile.roleName === 'Admin Gudang' ? 'admin' : 'owner');
    setPage(profile.roleName === 'Admin Gudang' ? 'Produk & Varian' : 'Dashboard');
    setIsLoggedIn(true);
   })
   .catch(error => {
    if (cancelled) return;
    window.localStorage.removeItem(TOKEN_KEY);
    setIsLoggedIn(false);
    setApiError(error.message);
   })
   .finally(() => {
    if (!cancelled) setAuthLoading(false);
   });
  return () => { cancelled = true; };
 }, []);

 useEffect(() => {
  if (!isLoggedIn) return undefined;
  let cancelled = false;
  const load = async () => {
   setApiLoading(true);
   setApiError('');
   const loadVariants = async () => {
    const rows = await api.variants.list();
    if (!cancelled) setProducts(rows.map(mapVariant));
   };
   const loadSuppliers = async () => {
    const rows = await api.suppliers.list();
    if (!cancelled) setSuppliers(rows.map(mapSupplier));
   };
   const loadRestock = async () => {
    const rows = await api.restockRequests.list();
    if (!cancelled) {
     setRestockRequests(Object.fromEntries(rows.map(item => [item.sku, mapRestock(item)])));
    }
   };
   try {
    if (page === 'Dashboard') {
     const results = await Promise.all([
      api.dashboard.summary(),
      api.variants.list(),
      api.restockRequests.list(),
      api.categories.list(),
      api.suppliers.list()
     ]);
     if (!cancelled) {
      setDashboardData(unwrap(results[0]));
      setProducts(results[1].map(mapVariant));
      setRestockRequests(Object.fromEntries(results[2].map(item => [item.sku, mapRestock(item)])));
      setCategories(results[3].map(item => ({ id: item.category_id, name: item.category_name })));
      setSuppliers(results[4].map(mapSupplier));
     }
    } else if (page === 'Produk & Varian') {
     const [variants, categoryRows, supplierRows] = await Promise.all([api.variants.list(), api.categories.list(), api.suppliers.list()]);
     if (!cancelled) {
      setProducts(variants.map(mapVariant));
      setCategories(categoryRows.map(item => ({ id: item.category_id, name: item.category_name })));
      setSuppliers(supplierRows.map(mapSupplier));
     }
    } else if (page === 'Barang Masuk' || page === 'Barang Keluar') {
     await Promise.all([loadVariants(), loadSuppliers()]);
    } else if (page === 'Stock Opname') {
     const [variants, records] = await Promise.all([api.variants.list(), api.stockOpnames.list()]);
     if (!cancelled) {
      setProducts(variants.map(mapVariant));
      setOpnames(records);
     }
    } else if (page === 'Peringatan Restock') {
     await Promise.all([loadVariants(), loadRestock(), loadSuppliers()]);
    } else if (page === 'Pemasok') {
     await Promise.all([loadSuppliers(), loadVariants()]);
    } else if (page === 'Mutasi Stok') {
     const rows = await api.stockMovements.list();
     if (!cancelled) setMutations(rows.map(mapMovement));
    } else if (page === 'Laporan') {
     const today = localDateKey(new Date());
     const from = `${new Date().getFullYear()}-01-01`;
     if (isAdmin) {
      const rows = await api.stockMovements.list({ from: today, to: today, performed_by: userProfile.id });
      if (!cancelled) setReportData({ movements: rows.map(mapMovement) });
     } else {
      const [stock, movements, restock] = await Promise.all([
       api.reports.stock(),
       api.reports.movements({ from, to: today }),
       api.reports.restock()
      ]);
      if (!cancelled) setReportData({
       stock: unwrap(stock),
       movements: unwrap(movements),
       restock: unwrap(restock)
      });
     }
    } else if (page === 'Akun Saya') {
     const result = await api.auth.me();
     if (!cancelled) setUserProfile(mapProfile(unwrap(result)));
    }
   } catch (error) {
    if (!cancelled) setApiError(error.message);
   } finally {
    if (!cancelled) setApiLoading(false);
   }
  };
  load();
  return () => { cancelled = true; };
 }, [isLoggedIn, page, reloadKey, role, userProfile.id]);

 const activeMutations = mutations;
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
 const runMutation = async action => {
  setSaving(true);
  setApiError('');
  try {
   const result = await action();
   setReloadKey(current => current + 1);
   return result;
  } catch (error) {
   setApiError(error.message);
   notify(error.message);
   return null;
  } finally {
   setSaving(false);
  }
 };

 const toggleNotifications = async () => {
  const shouldOpen = !notificationsOpen;
  setNotificationsOpen(shouldOpen);
  if (!shouldOpen) return;
  setNotificationsLoading(true);
  setApiError('');
  try {
   setNotifications(await api.notifications.list());
  } catch (error) {
   setApiError(error.message);
  } finally {
   setNotificationsLoading(false);
  }
 };

 const markNotificationRead = async notification => {
  if (notification.delivery_status === 'read') return;
  const result = await runMutation(() => api.notifications.markRead(notification.notification_id));
  if (result) {
   setNotifications(current => current.map(item => item.notification_id === notification.notification_id
    ? unwrap(result)
    : item));
  }
 };

 const openSettings = async () => {
  if (isAdmin) { notify('Pengaturan hanya dapat diakses oleh Owner.'); return; }
  setApiError('');
  setSaving(true);
  try {
   const result = unwrap(await api.settings.get());
   setSettingsData(result.settings || {});
   setModal('settings');
  } catch (error) {
   setApiError(error.message);
  } finally {
   setSaving(false);
  }
 };

 const saveSettings = async e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const result = await runMutation(() => api.settings.update({
   'store.name': form.get('storeName')?.toString().trim(),
   'inventory.timezone': form.get('timezone')?.toString().trim()
  }));
  if (result) {
   setSettingsData(unwrap(result).settings || {});
   setModal('');
   notify('Pengaturan berhasil diperbarui.');
  }
 };

 const deleteProduct = async product => {
  if (isAdmin) { notify('Admin tidak memiliki izin menghapus produk permanen'); return; }
  if (!window.confirm(`Hapus varian ${product.name} (${product.sku})?`)) return;
  const result = await runMutation(() => api.variants.remove(product.id));
  if (result) notify(`Varian ${product.name} (${product.sku}) berhasil diarsipkan.`);
 };
 const go = (name) => {
  if (!allowedPages.includes(name)) { notify('Halaman ini hanya tersedia untuk Owner'); return; }
  setPage(name);
  setMobileNav(false);
  setQuery('');
  window.scrollTo({ top: 0, behavior: 'smooth' });
 };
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
   if (notificationMenuRef.current && !notificationMenuRef.current.contains(e.target)) {
    setNotificationsOpen(false);
   }
  };
  window.addEventListener('keydown', handleKeyDown);
  document.addEventListener('mousedown', handleClickOutside);
  return () => {
   window.removeEventListener('keydown', handleKeyDown);
   document.removeEventListener('mousedown', handleClickOutside);
  };
 }, []);

 const addProduct = async e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const material = f.get('material')?.toString() || 'Voal';
  const model = f.get('model')?.toString() || 'Segi empat';
  const color = f.get('color')?.toString().trim() || 'Polos';
  const size = f.get('size')?.toString().trim() || '115 × 115 cm';
  const categoryId = Number(f.get('category'));
  const supplierId = Number(f.get('supplier')) || null;
  const stock = Math.max(0, Number(f.get('stock') || 0));
  const min = Math.max(0, Number(f.get('min') || 10));
  const price = Math.max(0, Number(f.get('price') || 0));

  if (!name) { notify('Nama produk wajib diisi'); return; }
  if (!categoryId) { notify('Kategori produk wajib dipilih'); return; }
  const matPrefix = material.slice(0, 2).toUpperCase();
  const modPrefix = model.slice(0, 2).toUpperCase();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const tones = ['#e8d7bd', '#d4b8b8', '#c9b1a5', '#e4d2cb', '#d7c6b3', '#b7a6c8', '#8b9275', '#f2f0e8'];
  const tone = tones[Math.floor(Math.random() * tones.length)];
  const result = await runMutation(() => api.products.create({
   product_name: name,
   description: '',
   is_active: true,
   variants: [{
    sku: `SKL-${matPrefix}-${modPrefix}-${randomSuffix}`,
    category_id: categoryId,
    preferred_supplier_id: supplierId,
    material_name: material,
    model_name: model,
    color_or_motif: color,
    size_label: size,
    stock_on_hand: stock,
    safety_stock: min,
    unit_price: price,
    display_tone: tone
   }]
  }));
  if (result) {
   setModal('');
   notify(`Produk "${name}" berhasil ditambahkan.`);
  }
 };

 const addSupplier = async e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const categories = f.get('categories')?.toString().split(',').map(item => item.trim()).filter(Boolean) || [];
  const phone = f.get('phone')?.toString().trim() || '';
  const email = f.get('email')?.toString().trim() || '';
  const address = f.get('address')?.toString().trim() || '';

  if (!name) { notify('Nama pemasok wajib diisi'); return; }

  const result = await runMutation(() => api.suppliers.create({
   supplier_name: name,
   phone: phone || null,
   email: email || null,
   address: address || null,
   supplier_status: 'active',
   categories
  }));
  if (result) {
   setModal('');
   notify(`Pemasok "${name}" berhasil ditambahkan.`);
  }
 };

 const recordTransaction = async ({ type, sku, qty, ref, note, supplierId }) => {
  const p = products.find(x => x.sku === sku);
  if (!p) { notify('Varian produk tidak ditemukan'); return false; }
  if (qty <= 0) { notify('Jumlah unit harus lebih dari 0'); return false; }
  if (type === 'out' && qty > p.stock) {
   notify(`Gagal: Jumlah keluar (${qty}) melebihi stok yang ada (${p.stock} unit)`);
   return false;
  }
  if (!p.id) { notify('ID varian tidak tersedia dari backend.'); return false; }
  const result = await runMutation(() => api.stockTransactions.create({
   transaction_type: type === 'in' ? 'stock_in' : 'stock_out',
   reference_code: ref || `${type === 'in' ? 'IN' : 'OUT'}-${Date.now()}`,
   ...(type === 'in' ? { supplier_id: supplierId || p.supplierId || undefined } : {}),
   occurred_at: new Date().toISOString(),
   notes: note || '',
   confirm: true,
   items: [{ variant_id: p.id, quantity: qty, unit_price: p.price }]
  }));
  if (!result) return false;
  notify(type === 'in' ? `Barang masuk ${qty} unit berhasil dicatat.` : `Barang keluar ${qty} unit berhasil dicatat.`);
  return true;
 };

 const submitStockOpname = async counts => {
  if (products.some(product => !product.id)) { notify('Data ID varian belum lengkap dari backend.'); return; }
  const items = products.map(product => ({
   variant_id: product.id,
   physical_quantity: Number(counts[product.sku] ?? product.stock),
   reason: 'Pemeriksaan fisik'
  }));
  const result = await runMutation(async () => {
   const created = await api.stockOpnames.create({
    reference_code: `SO-${Date.now()}`,
    occurred_at: new Date().toISOString(),
    notes: isAdmin ? 'Stock opname diajukan untuk persetujuan Owner.' : 'Stock opname oleh Owner.',
    items
   });
   if (!isAdmin) {
    const opnameId = unwrap(created)?.opname_id || unwrap(created)?.stock_opname_id;
    if (!opnameId) throw new Error('Backend tidak mengembalikan ID stock opname untuk konfirmasi.');
    return api.stockOpnames.confirm(opnameId);
   }
   return created;
  });
  if (result) notify(isAdmin ? 'Draft stock opname tersimpan untuk ditinjau Owner.' : 'Stock opname berhasil dikonfirmasi.');
 };

 const approvePendingOpname = async opnameId => {
  if (isAdmin || !opnameId) return;
  const result = await runMutation(() => api.stockOpnames.confirm(opnameId));
  if (result) notify('Stock opname berhasil disetujui dan stok diperbarui.');
 };

 const ensureRestockRequest = async product => {
  const currentRequest = restockRequests[product.sku];
  if (currentRequest?.id) return currentRequest.id;
  const created = await api.restockRequests.create({
   variant_id: product.id,
   supplier_id: currentRequest?.supplierId || product.supplierId || undefined,
   recommended_quantity: currentRequest?.quantity || Math.max(2 * product.min - product.stock, product.min)
  });
  const requestId = unwrap(created)?.restock_request_id || unwrap(created)?.request_id;
  if (!requestId) throw new Error('Backend tidak mengembalikan ID pengajuan restock.');
  return requestId;
 };

 const handleRestockAction = async sku => {
  if (isAdmin) { notify('Persetujuan restock hanya dapat dilakukan oleh Owner'); return; }
  const currentReq = restockRequests[sku];
  const product = products.find(item => item.sku === sku);
  if (!product) { notify('Varian restock tidak ditemukan.'); return; }
  const result = await runMutation(async () => {
   const requestId = await ensureRestockRequest(product);
   return currentReq?.status === 'approved'
    ? api.restockRequests.order(requestId)
    : api.restockRequests.approve(requestId);
  });
  if (result) notify(currentReq?.status === 'approved' ? `PO lokal untuk ${sku} berhasil dicatat.` : `Usulan restock ${sku} disetujui.`);
 };

 const handleCancelRestock = async sku => {
  if (isAdmin) { notify('Perubahan status restock hanya dapat dilakukan oleh Owner'); return; }
  const reason = window.prompt('Masukkan alasan pembatalan restock:');
  if (reason === null) return;
  if (!reason.trim()) { notify('Alasan pembatalan wajib diisi.'); return; }
  const product = products.find(item => item.sku === sku);
  if (!product) { notify('Varian restock tidak ditemukan.'); return; }
  const result = await runMutation(async () => {
   const requestId = await ensureRestockRequest(product);
   return api.restockRequests.cancel(requestId, { reason: reason.trim() });
  });
  if (result) notify(`Usulan restock ${sku} berhasil dibatalkan.`);
 };

 const handleRestoreRestock = async sku => {
  if (isAdmin) { notify('Perubahan status restock hanya dapat dilakukan oleh Owner'); return; }
  const requestId = restockRequests[sku]?.id;
  if (!requestId) { notify('ID pengajuan restock tidak tersedia.'); return; }
  const result = await runMutation(() => api.restockRequests.restore(requestId));
  if (result) notify(`Usulan restock ${sku} berhasil dipulihkan.`);
 };

 const receiveRestock = async sku => {
  const request = restockRequests[sku];
  const product = products.find(item => item.sku === sku);
  if (!request?.id || !product) { notify('Data pengajuan restock tidak lengkap.'); return; }
  const quantityInput = window.prompt('Jumlah unit yang diterima:', String(request.quantity || 1));
  if (quantityInput === null) return;
  const quantity = Number(quantityInput);
  if (!Number.isInteger(quantity) || quantity <= 0) { notify('Jumlah penerimaan harus berupa bilangan bulat lebih dari 0.'); return; }
  const referenceCode = window.prompt('Nomor faktur / surat jalan:', '');
  if (referenceCode === null) return;
  const result = await runMutation(() => api.restockRequests.receive(request.id, {
   received_quantity: quantity,
   reference_code: referenceCode.trim(),
   occurred_at: new Date().toISOString(),
   notes: 'Penerimaan barang restock'
  }));
  if (result) notify(`Penerimaan restock ${sku} berhasil dicatat.`);
 };

 const updateProduct = async e => {
  if (isAdmin) { notify('Admin hanya dapat melihat dan menambah produk'); return; }
  e.preventDefault();
  if (!editingProduct) return;
  const f = new FormData(e.currentTarget);
  const name = f.get('name')?.toString().trim();
  const categoryId = Number(f.get('category')) || editingProduct.categoryId;
  const material = f.get('material')?.toString() || editingProduct.material;
  const model = f.get('model')?.toString() || editingProduct.model;
  const color = f.get('color')?.toString().trim() || editingProduct.color;
  const size = f.get('size')?.toString().trim() || editingProduct.size;
  const supplierId = Number(f.get('supplier')) || null;
  const min = Math.max(0, Number(f.get('min') || 10));
  const price = Math.max(0, Number(f.get('price') || 0));

  if (!name) { notify('Nama produk tidak boleh kosong'); return; }

  if (!editingProduct.productId || !editingProduct.id) { notify('ID produk atau varian tidak tersedia dari backend.'); return; }
  const result = await runMutation(async () => {
   if (name !== editingProduct.name) {
    await api.products.update(editingProduct.productId, { product_name: name });
   }
   return api.variants.update(editingProduct.id, {
    category_id: categoryId,
    preferred_supplier_id: supplierId,
    material_name: material,
    model_name: model,
    color_or_motif: color,
    size_label: size,
    safety_stock: min,
    unit_price: price
   });
  });
  if (result) {
   setEditingProduct(null);
   setModal('');
   notify(`Data varian produk ${name} (${editingProduct.sku}) berhasil diperbarui.`);
  }
 };

 const handleLogin = async (email, password, selectedRole) => {
  setAuthLoading(true);
  setApiError('');
  try {
   const loginResult = unwrap(await api.auth.login({ email: email.trim(), password }));
   if (!loginResult?.access_token) throw new Error('Backend tidak mengembalikan access token.');
   window.localStorage.setItem(TOKEN_KEY, loginResult.access_token);
   const profile = mapProfile(unwrap(await api.auth.me()));
   const actualRole = profile.roleName === 'Admin Gudang' ? 'admin' : 'owner';
   if (actualRole !== selectedRole) {
    window.localStorage.removeItem(TOKEN_KEY);
    throw new Error(`Akun ini memiliki peran ${profile.roleName}, bukan peran yang dipilih.`);
   }
   setUserProfile(profile);
   setRole(actualRole);
   setPage(actualRole === 'admin' ? 'Produk & Varian' : 'Dashboard');
   setIsLoggedIn(true);
   notify(`Selamat datang, ${profile.name} (${profile.roleName}).`);
  } catch (error) {
   window.localStorage.removeItem(TOKEN_KEY);
   throw error;
  } finally {
   setAuthLoading(false);
  }
 };

 const handleLogout = async () => {
  try {
   await api.auth.logout();
  } catch (error) {
   setApiError(`Logout backend gagal: ${error.message}`);
  } finally {
   window.localStorage.removeItem(TOKEN_KEY);
   setIsLoggedIn(false);
   setModal('');
   setUserProfile({ name: '', email: '', phone: '', storeName: 'Toko Hijab Sakila Kab. Bogor', id: null, roleName: '' });
   notify('Sesi lokal telah ditutup.');
  }
 };

 const updateProfile = async e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const name = form.get('name')?.toString().trim();
  const phone = form.get('phone')?.toString().trim() || '';
  if (!name) { notify('Nama lengkap tidak boleh kosong'); return; }
  const result = await runMutation(() => api.users.updateMe({ full_name: name, phone: phone || null }));
  if (result) {
   setUserProfile(mapProfile(unwrap(result)));
   setModal('');
   notify('Profil berhasil diperbarui.');
  }
 };

 if (authLoading && isLoggedIn) return <div className="login-screen"><div className="empty-state">Memeriksa sesi login...</div></div>;
 if (!isLoggedIn) {
  return (
   <>
    <LoginPage
     onLogin={handleLogin}
     loading={authLoading}
     authError={apiError}
    />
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
     {activeNav.map(group => (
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
     {!isAdmin && <button className="nav-item" onClick={openSettings} disabled={saving}>
      <Settings size={18} /><span>Pengaturan</span>
     </button>}
     <div className="sidebar-version">SAKILA INVENTORY <span>v0.1.0 · {isAdmin ? 'ADMIN ACCESS' : 'OWNER ACCESS'}</span></div>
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
      <div className="profile-wrapper" ref={notificationMenuRef}>
       <button className={`icon-btn notification-btn${notificationsOpen ? ' active' : ''}`} onClick={toggleNotifications} aria-label="Notifikasi" aria-expanded={notificationsOpen}>
        <Bell size={18} />{notifications.some(item => item.delivery_status !== 'read') && <i />}
       </button>
       {notificationsOpen && (
        <div className="profile-dropdown" style={{ width: '320px', maxHeight: '420px', overflowY: 'auto' }}>
         <div className="profile-dropdown-header"><strong>Notifikasi</strong></div>
         {notificationsLoading && <div className="empty-state">Memuat notifikasi...</div>}
         {!notificationsLoading && notifications.map(item => (
          <button
           key={item.notification_id}
           type="button"
           className="profile-dropdown-item"
           onClick={() => markNotificationRead(item)}
          >
           <Bell size={15} />
           <span>
            <strong>{item.notification_title}</strong><br />
            {item.notification_message}<br />
            <small>{item.created_at ? new Date(item.created_at).toLocaleString('id-ID') : item.delivery_status}</small>
           </span>
          </button>
         ))}
         {!notificationsLoading && notifications.length === 0 && <div className="empty-state">Belum ada notifikasi.</div>}
        </div>
       )}
      </div>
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
        <div className="avatar">{activeProfile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
        <div className="profile-info">
         <strong>{activeProfile.name}</strong>
         <small>{isAdmin ? 'Admin / Staf Gudang' : 'Owner (Pemilik)'}</small>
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
          <div className="avatar">{activeProfile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
           <div className="profile-dropdown-name">{activeProfile.name}</div>
           <div className="profile-dropdown-email">{activeProfile.email}</div>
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
          <span>Edit Profil Saya</span>
         </button>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           go('Akun Saya');
          }}
         >
          <ShieldCheck size={15} />
          <span>Profil & Wewenang Saya</span>
         </button>

         <button
          className="profile-dropdown-item"
          onClick={() => {
           setProfileMenuOpen(false);
           setModal('change_password');
          }}
         >
          <Lock size={15} />
          <span>Ubah kata sandi</span>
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
     {apiError && (
      <div className="info-note" role="alert" style={{ borderColor: '#F2D1CB', background: '#FFF4F1', color: '#9F4F42' }}>
       <AlertTriangle size={16} />
       <span>{apiError}</span>
       <button type="button" className="text-link" onClick={() => setReloadKey(value => value + 1)}>Coba lagi</button>
      </div>
     )}
     {apiLoading && <div className="empty-state" role="status">Memuat data dari backend...</div>}
     {page === 'Dashboard' && (
      <Dashboard
       products={products}
       low={low}
       summary={dashboardData}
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
       categories={categories}
       resetFilters={resetFilters}
       setModal={setModal}
       setDetailProduct={setDetailProduct}
       setEditingProduct={setEditingProduct}
       canEditProducts={!isAdmin}
       onDeleteProduct={isAdmin ? undefined : deleteProduct}
       loading={apiLoading}
      />
     )}
     {page === 'Barang Masuk' && <StockPage type="in" products={products} suppliers={suppliers} recordTransaction={recordTransaction} notify={notify} go={go} saving={saving} />}
     {page === 'Barang Keluar' && <StockPage type="out" products={products} suppliers={suppliers} recordTransaction={recordTransaction} notify={notify} go={go} saving={saving} />}
     {page === 'Stock Opname' && (
      <StockOpname
       products={products}
       role={role}
       opnames={opnames}
       onSubmitCounts={submitStockOpname}
       onApproveSubmission={approvePendingOpname}
       notify={notify}
       saving={saving}
      />
     )}
     {page === 'Peringatan Restock' && (
      <Restock
       products={products}
       low={low}
       restockRequests={restockRequests}
       onRestockAction={handleRestockAction}
       onCancelRestock={handleCancelRestock}
       onRestoreRestock={handleRestoreRestock}
        onReceiveRestock={receiveRestock}
       readOnly={isAdmin}
       notify={notify}
        saving={saving}
      />
     )}
     {page === 'Pemasok' && !isAdmin && <Suppliers suppliers={suppliers} products={products} setModal={setModal} setDetailSupplier={setDetailSupplier} notify={notify} />}
     {page === 'Mutasi Stok' && <Mutations mutations={activeMutations} notify={notify} loading={apiLoading} />}
      {page === 'Laporan' && <Reports products={products} mutations={activeMutations} reportData={reportData} role={role} activeProfile={activeProfile} setExportPreview={setExportPreview} notify={notify} />}
     {page === 'Akun Saya' && isAdmin
       ? <AdminAccountPage profile={activeProfile} onEditProfile={() => setModal('edit_profile')} onChangePassword={() => setModal('change_password')} onLogout={() => setModal('logout_confirm')} />
      : page === 'Akun Saya' && <OwnerAccountPage userProfile={userProfile} setModal={setModal} onLogout={() => setModal('logout_confirm')} notify={notify} />
     }
    </div>

    <footer className="footer">
     <span>© 2026 Sakila Inventory System · Toko Hijab Sakila Kab. Bogor</span>
     <span><i></i> Akses {isAdmin ? 'Admin/Staf Gudang' : `Owner (${userProfile.name})`}</span>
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
        <p>Lengkapi informasi varian kerudung untuk dicatat ke inventaris.</p>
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
        <select name="category" required defaultValue="">
         <option value="" disabled>Pilih kategori</option>
         {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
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
      <ColorSwatchField id="new-product-color" />
       <label className="field">
        Ukuran dimensi
        <input name="size" placeholder="115 × 115 cm" defaultValue="115 × 115 cm" />
       </label>
       <label className="field">
        Pemasok utama
        <select name="supplier">
         <option value="">Tanpa pemasok</option>
         {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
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
      <label className="field">
        Harga satuan (Rp)
        <input type="number" min="0" name="price" placeholder="28000" defaultValue="28000" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit" disabled={saving || categories.length === 0}><Plus size={16} /> Simpan produk</button>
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
        <select name="category" defaultValue={editingProduct.categoryId || ''} required>
         {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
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
      <ColorSwatchField id="edit-product-color" defaultValue={editingProduct.color} />
       <label className="field">
        Ukuran dimensi
        <input name="size" defaultValue={editingProduct.size} placeholder="115 × 115 cm" />
       </label>
       <label className="field">
        Pemasok utama
        <select name="supplier" defaultValue={editingProduct.supplierId || ''}>
         <option value="">Tanpa pemasok</option>
         {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
       </label>
       <label className="field">
        Stok saat ini (unit)
        <input type="number" value={editingProduct.stock} readOnly />
       </label>
       <label className="field">
        Batas minimum (Safety Stock)
        <input type="number" min="0" name="min" defaultValue={editingProduct.min} />
       </label>
      <label className="field">
        Harga satuan (Rp)
        <input type="number" min="0" name="price" defaultValue={editingProduct.price} placeholder="28000" />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => { setModal(''); setEditingProduct(null); }}>Batal</button>
       <button className="btn btn-primary" type="submit" disabled={saving}><Check size={16} /> Simpan perubahan</button>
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
        <input name="phone" placeholder="0812-xxxx-xxxx" />
       </label>
       <label className="field">
        Alamat email
        <input type="email" name="email" placeholder="kontak@pemasok.id" />
       </label>
       <label className="field full">
        Alamat gudang / kantor
        <textarea name="address" rows="2" placeholder="Jl. Raya Tajur, Bogor..."></textarea>
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit" disabled={saving}><Plus size={16} /> Simpan pemasok</button>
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
      <div className="product-thumb large"><img src={productImageFor(detailProduct)} alt={detailProduct.name} className="w-full h-full object-cover rounded-lg" /></div>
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
       {!isAdmin && <button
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
       </button>}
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

   {/* Modal Pratinjau Laporan */}
   {exportPreview && (
    <div className="modal-backdrop" onClick={() => setExportPreview(null)}>
     <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">PRATINJAU LAPORAN</span>
        <h2>{exportPreview.title}</h2>
        <p>Format unduhan: JSON · Data bersumber dari endpoint laporan backend.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setExportPreview(null)}><X size={18} /></button>
      </div>
      <div className="export-modal-preview">
       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div><strong>Toko Hijab Sakila Kab. Bogor</strong><br /><small className="muted">Laporan Persediaan & Mutasi Stok</small></div>
        <div style={{ textAlign: 'right' }}><strong>Tanggal: {new Intl.DateTimeFormat('id-ID').format(new Date())}</strong><br /><small className="muted">Petugas: {activeProfile.name} ({isAdmin ? 'Admin Gudang' : 'Owner'})</small></div>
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
       <span>Backend menyediakan laporan JSON. Ekspor PDF/XLSX belum tersedia.</span>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setExportPreview(null)}>Tutup</button>
       <button className="btn btn-primary" onClick={() => {
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `${exportPreview.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
        setExportPreview(null);
        notify('Laporan JSON dari backend berhasil diunduh.');
       }}>
        <Download size={15} /> Unduh JSON
       </button>
      </div>
     </div>
    </div>
   )}

   {modal === 'settings' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form className="modal" onSubmit={saveSettings} onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">PENGATURAN SISTEM</span>
        <h2>Pengaturan inventaris</h2>
        <p>Pengaturan yang disimpan melalui API backend.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">Nama toko
        <input name="storeName" required maxLength="160" defaultValue={settingsData?.['store.name'] || ''} />
       </label>
       <label className="field full">Zona waktu
        <input name="timezone" required maxLength="64" defaultValue={settingsData?.['inventory.timezone'] || 'Asia/Jakarta'} />
       </label>
       <label className="field full">Aturan stok rendah
        <input readOnly value={settingsData?.['inventory.low_stock_operator'] || 'Ditetapkan backend'} />
       </label>
       <label className="field full">Rumus rekomendasi restock
        <input readOnly value={settingsData?.['inventory.restock_formula'] || 'Ditetapkan backend'} />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Tutup</button>
       <button className="btn btn-primary" type="submit" disabled={saving}><Check size={16} /> Simpan pengaturan</button>
      </div>
     </form>
    </div>
   )}

   {/* Modal Edit Profil Pengguna */}
   {modal === 'edit_profile' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <form
      className="modal"
      onSubmit={updateProfile}
      onClick={e => e.stopPropagation()}
     >
      <div className="modal-head">
       <div>
        <span className="eyebrow">AKUN PENGGUNA</span>
        <h2>Edit profil {isAdmin ? 'Admin Gudang' : 'Owner'}</h2>
        <p>Perbarui identitas profil untuk sesi aktif sistem inventaris.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="form-grid">
       <label className="field full">
        Nama lengkap
        <input required name="name" defaultValue={activeProfile.name} placeholder="Nama lengkap" />
       </label>
       <label className="field full">
        Alamat email
        <input readOnly type="email" value={activeProfile.email} />
       </label>
       <label className="field">
        Nomor telepon / WA
        <input name="phone" defaultValue={activeProfile.phone} placeholder="0812-xxxx-xxxx" />
       </label>
       <label className="field">
        Peran sistem
        <input readOnly value={isAdmin ? 'Admin / Staf Gudang' : 'Owner (Pemilik Toko)'} style={{ background: '#FAF0F2', color: '#7D4D56' }} />
       </label>
       <label className="field full">
        Nama toko / unit usaha
        <input readOnly value={activeProfile.storeName} />
       </label>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="submit" disabled={saving}><Check size={16} /> Simpan perubahan</button>
      </div>
     </form>
    </div>
   )}

   {modal === 'change_password' && (
    <div className="modal-backdrop" onClick={() => setModal('')}>
     <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
       <div>
        <span className="eyebrow">KEAMANAN AKUN</span>
        <h2>Ubah kata sandi</h2>
        <p>Backend belum menyediakan endpoint untuk perubahan kata sandi.</p>
       </div>
       <button type="button" className="icon-btn" onClick={() => setModal('')}><X size={18} /></button>
      </div>
      <div className="info-note"><AlertTriangle size={16} /><span>Perubahan kata sandi tidak disimpan secara lokal agar tidak memberi kesan bahwa kredensial backend sudah berubah.</span></div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button className="btn btn-primary" type="button" onClick={() => setModal('')}>Tutup</button>
      </div>
     </div>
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
        Anda akan diarahkan kembali ke halaman login dan token backend akan dicabut.
       </span>
      </div>
      <div className="modal-foot">
       <button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Batal</button>
       <button
        className="btn btn-primary"
        style={{ background: '#D47B6A', borderColor: '#D47B6A' }}
        onClick={handleLogout}
        disabled={saving}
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

function LoginPage({ onLogin, loading, authError }) {
 const [selectedRole, setSelectedRole] = useState('owner');
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [remember, setRemember] = useState(true);
 const [feedback, setFeedback] = useState(null);

 const handleSubmit = async e => {
  e.preventDefault();
  setFeedback(null);
  try {
   await onLogin(email, password, selectedRole);
  } catch (error) {
   setFeedback({ type: 'error', text: error.message });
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
      <span>Akses Owner & Admin Gudang</span>
     </div>
    </div>

    <form className="login-form" onSubmit={handleSubmit} autoComplete="off">
     <label className="field">
      Masuk sebagai
      <select
       value={selectedRole}
       onChange={e => {
        const nextRole = e.target.value;
        setSelectedRole(nextRole);
        setEmail('');
        setPassword('');
        setFeedback(null);
       }}
      >
       <option value="owner">Owner (Pemilik)</option>
       <option value="admin">Admin / Staf Gudang</option>
      </select>
     </label>
     <label className="field">
      Email Akun {selectedRole === 'admin' ? 'Admin' : 'Pemilik'}
      <input
       type="email"
       required
       autoComplete="off"
       value={email}
       onChange={e => {
        setEmail(e.target.value);
        if (feedback) setFeedback(null);
       }}
       placeholder={`Masukkan email akun ${selectedRole === 'admin' ? 'Admin' : 'pemilik'}`}
      />
     </label>
     <label className="field">
      Kata Sandi
      <div className="password-input-wrap">
       <input
        type={showPassword ? 'text' : 'password'}
        required
       autoComplete="new-password"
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

     {(feedback || authError) && !feedback && (
      <div className="auth-feedback-inline error"><AlertTriangle size={14} /><span>{authError}</span></div>
     )}
     <button className="btn btn-primary full-btn" type="submit" disabled={loading} style={{ height: '42px', fontSize: '12px' }}>
      <Check size={16} /> {loading ? 'Menghubungkan...' : 'Masuk ke Sistem'}
     </button>
    </form>

    <div className="login-footer-text">
     <span>© 2026 Toko Hijab Sakila · Autentikasi melalui backend</span>
    </div>
   </div>
  </div>
 );
}

function PageHeading({ eyebrow, title, desc, action, icon: Icon = Plus, onAction, beforeAction }) {
 return (
  <div className="page-heading">
   <div>
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>
    <p>{desc}</p>
   </div>
  {(beforeAction || action) && (
   <div className="page-heading-actions">
    {beforeAction}
    {action && (
    <button className="btn btn-primary" onClick={onAction}>
     {Icon && <Icon size={16} />} {action}
    </button>
    )}
   </div>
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

function Dashboard({ products, low, summary, go, notify, setDetailProduct, setEditingProduct, setModal }) {
 const inventory = summary?.inventory || {};
 const daily = (summary?.movement?.daily || []).map(item => ({
  day: new Date(item.date || item.day).toLocaleDateString('id-ID', { weekday: 'short' }),
  masuk: Number(item.inbound_quantity ?? item.stock_in ?? 0),
  keluar: Number(item.outbound_quantity ?? item.stock_out ?? 0)
 }));
 const total = Number(inventory.total_units ?? products.reduce((sum, product) => sum + product.stock, 0));
 const variantCount = Number(inventory.variant_count ?? products.length);
 const lowCount = Number(inventory.low_stock_variant_count ?? low.length);
 const inventoryValue = Number(inventory.inventory_value ?? products.reduce((sum, product) => sum + product.stock * product.price, 0));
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
   <div className="date-chip"><CalendarDays size={15} /> {new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date())} <span>•</span> Data backend</div>
   <div className="stats-grid">
    <Stat label="Total unit stok" value={total.toLocaleString('id-ID')} sub="Unit dari semua varian" icon={Boxes} tone="teal" />
    <Stat label="Varian produk" value={variantCount.toString().padStart(2, '0')} sub="SKU terdaftar" icon={Package} tone="blue" />
    <Stat label="Stok menipis" value={lowCount.toString().padStart(2, '0')} sub="Perlu ditindaklanjuti" icon={AlertTriangle} tone="amber" />
    <Stat label="Estimasi nilai stok" value={money(inventoryValue)} sub="Berdasarkan harga satuan" icon={ShoppingBasket} tone="purple" />
   </div>

   <div className="dashboard-grid">
    <section className="panel chart-panel">
     <div className="panel-heading">
      <div>
       <h3>Pergerakan stok</h3>
       <p>Rekap mutasi dari dashboard backend</p>
      </div>
      <span className="status status-neutral">Data API</span>
     </div>
     <div className="chart-legend">
      <span><i className="legend-dot masuk"></i>Barang masuk</span>
      <span><i className="legend-dot keluar"></i>Barang keluar</span>
     </div>
     <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
       <AreaChart data={daily} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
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
      {daily.length === 0 && <div className="empty-state">Belum ada mutasi pada rentang data dashboard.</div>}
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
        <div className="product-thumb"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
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

function ProductTable({ products, onDetail, onEdit, onDelete, canEdit = true }) {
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
         <div className="product-thumb small"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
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
         {canEdit && (
          <button className="icon-btn edit-btn" title="Edit varian produk" onClick={() => onEdit && onEdit(p)}>
           <Pencil size={15} />
          </button>
         )}
         {onDelete && (
          <button className="icon-btn delete-btn" title="Hapus varian produk" aria-label={`Hapus ${p.name} (${p.sku})`} onClick={() => onDelete(p)}>
           <Trash2 size={15} />
          </button>
         )}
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

function Products({ products, query, setQuery, filter, setFilter, categoryFilter, setCategoryFilter, categories, resetFilters, setModal, setDetailProduct, setEditingProduct, canEditProducts, onDeleteProduct, loading }) {
 return (
  <>
   <PageHeading
    eyebrow="KATALOG INVENTARIS"
    title="Produk & varian"
    desc={canEditProducts
     ? 'Kelola katalog kerudung, SKU, atribut varian, dan batas minimum stok.'
     : 'Lihat katalog dan tambahkan varian baru. Pengubahan dan penghapusan permanen hanya tersedia untuk Owner.'}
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
       {categories.map(category => <option key={category.id} value={category.name}>{category.name}</option>)}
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
        a.download = 'katalog-sakila.csv';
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
     canEdit={canEditProducts}
     onEdit={canEditProducts ? (p) => {
      setEditingProduct(p);
      setModal('edit_product');
     } : undefined}
    onDelete={onDeleteProduct}
    />
    <div className="table-bottom">
     <span>Menampilkan <strong>{products.length}</strong> varian produk</span>
    <span>{loading ? 'Memuat katalog...' : 'Sumber data: backend'}</span>
    </div>
   </section>
  </>
 );
}

function StockPage({ type, products, suppliers, recordTransaction, notify, go, saving }) {
 const incoming = type === 'in';
 const [selected, setSelected] = useState(products[0]?.sku || '');
 const [supplierId, setSupplierId] = useState('');
 const [qty, setQty] = useState(10);
 const [ref, setRef] = useState('');
 const [note, setNote] = useState('');

 const p = products.find(x => x.sku === selected) || products[0];

 useEffect(() => {
  if (!products.some(product => product.sku === selected)) setSelected(products[0]?.sku || '');
 }, [products, selected]);

 const handleConfirm = async e => {
  e.preventDefault();
  if (!p) return;
  const success = await recordTransaction({
   type,
   sku: p.sku,
   qty: Number(qty),
   ref: ref.trim(),
   note: note.trim(),
   supplierId: Number(supplierId) || p.supplierId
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
       <p>Pencatatan oleh akun {incoming ? 'aktif' : 'gudang'} melalui backend.</p>
      </div>
     </div>
     <form onSubmit={handleConfirm}>
      <label className="field">
       Pilih varian kerudung
       <div className="select-wrap">
        <select value={selected} onChange={e => {
         const variant = products.find(item => item.sku === e.target.value);
         setSelected(e.target.value);
         setSupplierId(String(variant?.supplierId || ''));
        }}>
         {products.map(item => (
          <option key={item.sku} value={item.sku}>
           {item.name} — {item.variant} (Stok: {item.stock} unit)
          </option>
         ))}
        </select>
       </div>
      </label>
      {incoming && (
       <label className="field">
        Pemasok aktual
        <select value={supplierId || String(p?.supplierId || '')} onChange={e => setSupplierId(e.target.value)}>
         <option value="">Pilih pemasok</option>
         {suppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
        </select>
       </label>
      )}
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
         : 'Backend memvalidasi ketersediaan stok agar saldo tidak menjadi negatif.'}
       </span>
      </div>
      <button className="btn btn-primary full-btn" type="submit" disabled={saving || !p}>
       <Check size={16} /> {saving ? 'Menyimpan...' : `Konfirmasi barang ${incoming ? 'masuk' : 'keluar'}`}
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
     {p ? (
      <>
       <div className="preview-product">
        <div className="product-thumb large"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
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
     ) : <div className="empty-state">Belum ada varian produk dari backend.</div>}
     <div className="side-tip">
      <strong><ScanBarcode size={15} /> Pencatatan terintegrasi</strong>
      <p>Petugas transaksi ditetapkan oleh backend berdasarkan sesi login aktif.</p>
     </div>
    </section>
   </div>
  </>
 );
}

function StockOpname({ products, role, opnames, onSubmitCounts, onApproveSubmission, notify, saving }) {
 const isAdmin = role === 'admin';
 const [counts, setCounts] = useState(Object.fromEntries(products.map(p => [p.sku, p.stock])));
 const pendingOpnames = opnames.filter(item => ['draft', 'pending_approval'].includes(item.opname_status || item.status));

 useEffect(() => {
  setCounts(current => Object.fromEntries(products.map(product => [product.sku, current[product.sku] ?? product.stock])));
 }, [products]);

 const diffs = useMemo(() => {
  return products.map(p => {
   const physical = Number(counts[p.sku] ?? p.stock);
   return { sku: p.sku, diff: physical - p.stock };
  });
 }, [products, counts]);

 const hasDifferences = diffs.some(d => d.diff !== 0);
 const canSubmit = hasDifferences && products.length > 0 && !(isAdmin && pendingOpnames.length > 0);

 return (
  <>
   <PageHeading
    eyebrow="REKONSILIASI INVENTARIS"
    title="Stock opname"
    desc="Bandingkan jumlah stok fisik dengan catatan sistem dan dokumentasikan selisih."
    action={isAdmin ? (pendingOpnames.length ? undefined : hasDifferences ? 'Kirim ke Owner' : undefined) : (hasDifferences ? 'Terapkan penyesuaian' : undefined)}
    icon={Check}
    onAction={() => {
     if (canSubmit) onSubmitCounts(counts);
    }}
   />
   <div className="notice-banner">
    <div><RefreshCw size={19} /></div>
    <p>
     <strong>{isAdmin ? 'Pemeriksaan fisik oleh Admin/Staf Gudang' : 'Persetujuan rekonsiliasi oleh Owner'}</strong><br />
     {isAdmin
      ? 'Masukkan hasil hitung fisik. Data akan menunggu tinjauan Owner sebelum mengubah stok sistem.'
      : 'Tinjau hasil fisik dan setujui penyesuaian. Setiap perubahan tercatat pada riwayat Mutasi Stok.'}
    </p>
    <span className="status status-neutral">{isAdmin ? 'Input Admin · Approval Owner' : 'Otorisasi Owner'}</span>
   </div>
   {pendingOpnames.map(opname => (
    <div className="notice-banner" key={opname.opname_id || opname.stock_opname_id}>
     <div><Clock3 size={19} /></div>
     <p>
      <strong>Stock opname menunggu persetujuan</strong><br />
      {opname.reference_code || `Sesi #${opname.opname_id || opname.stock_opname_id}`} · {opname.performed_by_name || opname.created_by_name || 'Petugas gudang'} · {opname.created_at ? new Date(opname.created_at).toLocaleString('id-ID') : 'Draft'}.
     </p>
     {!isAdmin && (
      <button className="btn btn-primary" disabled={saving} onClick={() => onApproveSubmission(opname.opname_id || opname.stock_opname_id)}>
       <Check size={15} /> Setujui hasil
      </button>
     )}
    </div>
   ))}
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
      <button className="btn btn-primary" disabled={!canSubmit || saving} onClick={() => onSubmitCounts(counts)}>
       <Check size={15} /> {saving ? 'Menyimpan...' : isAdmin ? 'Kirim untuk persetujuan' : 'Terapkan penyesuaian'}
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
            <div className="product-thumb small"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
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

function Restock({ products, low, restockRequests, onRestockAction, onCancelRestock, onRestoreRestock, onReceiveRestock, readOnly = false, notify, saving }) {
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

 const restockMessage = low.length === 0
  ? 'Peringatan restock Toko Hijab Sakila\nAlhamdulillah, semua stok aman. Tidak ada produk di bawah batas minimum.'
  : [
   'Daftar Peringatan Restock Toko Hijab Sakila',
   ...low.map((product, index) => `${index + 1}. ${product.name} (${product.sku})\n   Warna/model: ${product.color} / ${product.model}\n   Stok saat ini: ${product.stock} unit\n   Batas minimum: ${product.min} unit`)
  ].join('\n');

 return (
  <>
   <PageHeading
    eyebrow="PENGENDALIAN PERSEDIAAN"
    title="Peringatan restock"
    desc="Daftar varian yang mencapai atau berada di bawah batas minimum (Safety Stock)."
    beforeAction={!readOnly && (
     <button type="button" className="btn btn-wa" onClick={() => openWhatsAppMessage(restockMessage)}>
      <img src="/wa.jpg" alt="" aria-hidden="true" className="w-5 h-5 object-contain rounded-full" /> Kirim ke WA
     </button>
    )}
    action={readOnly ? undefined : 'Ekspor rekap restock'}
    icon={Download}
    onAction={readOnly ? undefined : () => {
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
     notify('Rekap restock dari data backend berhasil diunduh sebagai CSV.');
    }}
   />
   <div className="restock-summary">
    <div className="restock-summary-icon"><BellRing size={20} /></div>
    <div>
     <strong>{actionNeededCount + approvedCount} varian memerlukan perhatian pengadaan {cancelledCount > 0 && `(${cancelledCount} usulan dibatalkan)`}</strong>
     <p>{readOnly
      ? 'Laporkan produk yang stoknya menipis kepada Owner. Persetujuan dan pemesanan restock hanya dapat dilakukan oleh Owner.'
      : 'Rumus rekomendasi: max(2 × safety stock − stok saat ini, safety stock). Otorisasi langsung oleh Pemilik Toko (Owner).'}
     </p>
    </div>
    <span className={`status ${actionNeededCount > 0 ? 'status-low' : 'status-ok'}`}>
     {actionNeededCount > 0 ? 'Perlu tindakan' : 'Terkendali'}
    </span>
   </div>

   {!readOnly && <div className="tab-pill-group">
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
   </div>}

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
        {!readOnly && <th>REKOMENDASI PESAN</th>}
        {!readOnly && <th>PEMASOK</th>}
        {!readOnly && <th>PRIORITAS</th>}
        {!readOnly && <th>STATUS PERSETUJUAN</th>}
        {!readOnly && <th>AKSI OWNER</th>}
       </tr>
      </thead>
      <tbody>
       {displayedLow.map(p => {
        const req = restockRequests[p.sku];
        const isUrgent = p.stock <= p.min / 2;
        const recQty = req?.quantity || Math.max(p.min * 2 - p.stock, p.min);
        const status = req?.status || 'suggested';
        return (
         <tr key={p.sku}>
          <td>
           <div className="table-product">
            <div className="product-thumb small"><img src={productImageFor(p)} alt={p.name} className="w-full h-full object-cover rounded-lg" /></div>
            <div>
             <strong>{p.name}</strong>
             <small>{p.variant}</small>
            </div>
           </div>
          </td>
          <td><strong className="negative">{p.stock} unit</strong></td>
          <td>{p.min} unit</td>
          {!readOnly && <td><strong>{recQty} unit</strong></td>}
          {!readOnly && <td>{p.supplier}</td>}
          {!readOnly && <td>
           <span className={`priority ${req?.priority === 'high' || (!req?.priority && isUrgent) ? 'urgent' : 'medium'}`}>
            {req?.priority === 'high' || (!req?.priority && isUrgent) ? 'Tinggi' : req?.priority === 'low' ? 'Rendah' : 'Sedang'}
           </span>
          </td>}
          {!readOnly && <td>
           {status === 'suggested' ? (
            <span className="restock-pill suggested">Diusulkan Sistem</span>
           ) : status === 'approved' ? (
            <span className="restock-pill approved">Disetujui Owner</span>
           ) : status === 'ordered' ? (
            <span className="restock-pill ordered">Dipesan (PO)</span>
           ) : status === 'received' ? (
            <span className="restock-pill approved">Diterima</span>
           ) : (
            <span className="restock-pill cancelled">
             <XCircle size={11} /> Dibatalkan Owner
            </span>
           )}
          </td>}
          {!readOnly && <td>
           <div className="restock-actions">
            {status === 'suggested' && (
             <>
              <button className="btn btn-small btn-primary" disabled={saving} onClick={() => onRestockAction(p.sku)} title="Setujui pengadaan varian ini">
               <ShieldCheck size={14} /> Setujui
              </button>
              <button className="btn btn-small btn-cancel" disabled={saving} onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan peringatan restock untuk varian ini">
               <XCircle size={13} /> Batalkan
              </button>
             </>
            )}
            {status === 'approved' && (
             <>
              <button className="btn btn-small btn-secondary" disabled={saving} onClick={() => onRestockAction(p.sku)} title="Terbitkan PO lokal">
               Terbitkan PO
              </button>
              <button className="btn btn-small btn-cancel" disabled={saving} onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan persetujuan restock ini">
               <XCircle size={13} /> Batal
              </button>
             </>
            )}
            {status === 'ordered' && (
             <>
              <span className="status status-ok" style={{ fontSize: '9.5px', padding: '3px 8px' }}>
               <i /> PO Terbit
              </span>
              <button className="btn btn-small btn-primary" disabled={saving} onClick={() => onReceiveRestock(p.sku)} title="Catat penerimaan restock">
               Terima
              </button>
              <button className="btn btn-small btn-cancel" disabled={saving} onClick={() => onCancelRestock && onCancelRestock(p.sku)} title="Batalkan PO lokal ini">
               <XCircle size={13} /> Batalkan PO
              </button>
             </>
            )}
            {status === 'received' && <span className="status status-ok"><i /> Penerimaan tercatat</span>}
            {status === 'cancelled' && (
             <button className="btn btn-small btn-restore" disabled={saving} onClick={() => onRestoreRestock && onRestoreRestock(p.sku)} title="Kembalikan status restock ke usulan sistem">
              <RotateCcw size={13} /> Pulihkan usulan
             </button>
            )}
           </div>
          </td>}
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
   {!readOnly && <div className="note-card">
    <AlertTriangle size={17} />
    <p>
     <strong>Notifikasi Gateway:</strong> Pengiriman email atau WhatsApp otomatis belum tersedia pada backend.
    </p>
   </div>}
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
        <span className={`status ${s.status === 'Aktif' ? 'status-ok' : 'status-neutral'}`}><i />{s.status}</span>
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
    {suppliers.length === 0 && <div className="empty-state">Belum ada pemasok pada backend.</div>}
   </div>
  </>
 );
}

function Mutations({ mutations, notify, loading }) {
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
     {filteredMutations.length === 0 && <div className="empty-state">{loading ? 'Memuat mutasi...' : 'Tidak ada mutasi yang cocok dengan kriteria pencarian.'}</div>}
    </div>
    <div className="table-bottom">
     <span>Menampilkan <strong>{filteredMutations.length}</strong> transaksi</span>
     <span>Riwayat dari backend</span>
    </div>
   </section>
  </>
 );
}

function Reports({ products, mutations, reportData, role, activeProfile, setExportPreview, notify }) {
 const [period, setPeriod] = useState('6 Bulan');
 const today = new Date();
 const rawMovementRows = role === 'admin'
  ? reportData?.movements || []
  : reportData?.movements?.rows || (Array.isArray(reportData?.movements) ? reportData.movements : []);
 const allTransactions = rawMovementRows.map(row => row.createdAt ? row : mapMovement(row));
 const dailyMutations = allTransactions.filter(mutation =>
  isOnLocalDate(mutation.createdAt, today) &&
  (role !== 'admin' || String(mutation.officer || '').includes(activeProfile.name))
 );
 if (role === 'admin') {
  const incoming = dailyMutations
   .filter(mutation => mutation.type === 'Barang masuk')
   .reduce((sum, mutation) => sum + mutation.change, 0);
  const outgoing = dailyMutations
   .filter(mutation => mutation.type === 'Barang keluar')
   .reduce((sum, mutation) => sum + Math.abs(mutation.change), 0);
  return (
   <>
    <PageHeading
     eyebrow="REKAP HARIAN GUDANG"
     title="Laporan aktivitas saya"
     desc="Rekap backend aktivitas barang masuk/keluar yang dicatat akun Admin ini hari ini."
    />
    <div className="stats-grid report-stats">
     <Stat label="Barang masuk hari ini" value={`${incoming} unit`} sub={`${dailyMutations.filter(m => m.type === 'Barang masuk').length} transaksi`} icon={ArrowDownToLine} tone="teal" />
     <Stat label="Barang keluar hari ini" value={`${outgoing} unit`} sub={`${dailyMutations.filter(m => m.type === 'Barang keluar').length} transaksi`} icon={ArrowUpFromLine} tone="blue" />
     <Stat label="Total aktivitas" value={dailyMutations.length} sub="Dicatat oleh akun ini" icon={Boxes} tone="purple" />
    </div>
    <section className="panel table-panel">
     <div className="panel-heading">
      <div><h3>Mutasi yang dicatat hari ini</h3><p>Hanya transaksi milik akun Admin yang sedang aktif.</p></div>
      <span className="status status-neutral">Data API</span>
     </div>
     <div className="table-scroll">
      <table>
       <thead><tr><th>WAKTU</th><th>JENIS</th><th>PRODUK</th><th>SKU</th><th>JUMLAH</th><th>REFERENSI</th></tr></thead>
       <tbody>
        {dailyMutations.map(mutation => (
         <tr key={mutation.id}>
          <td>{mutation.time}</td>
          <td>{mutation.type}</td>
          <td>{mutation.product}</td>
          <td><code>{mutation.sku}</code></td>
          <td>{mutation.change > 0 ? '+' : ''}{mutation.change} unit</td>
          <td>{mutation.ref || '-'}</td>
         </tr>
        ))}
       </tbody>
      </table>
      {dailyMutations.length === 0 && <div className="empty-state">Belum ada transaksi yang dicatat akun ini hari ini.</div>}
     </div>
    </section>
   </>
  );
 }

 const monthCount = period === 'Bulan Ini' ? 1 : period === '3 Bulan' ? 3 : 6;
 const rangeStart = new Date(today.getFullYear(), today.getMonth() - monthCount + 1, 1);
 const months = new Map();
 allTransactions.forEach(transaction => {
  const date = new Date(transaction.createdAt);
  if (Number.isNaN(date.getTime()) || date < rangeStart) return;
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const bucket = months.get(key) || { month: date.toLocaleDateString('id-ID', { month: 'short' }), masuk: 0, keluar: 0 };
  if (transaction.type === 'Barang masuk') bucket.masuk += Math.abs(transaction.change);
  if (transaction.type === 'Barang keluar') bucket.keluar += Math.abs(transaction.change);
  months.set(key, bucket);
 });
 const currentData = [...months.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([, item]) => item);
 const totalIncoming = currentData.reduce((sum, item) => sum + item.masuk, 0);
 const totalOutgoing = currentData.reduce((sum, item) => sum + item.keluar, 0);
 const stockTotals = reportData?.stock?.totals;
 const restockRows = reportData?.restock?.rows || (Array.isArray(reportData?.restock) ? reportData.restock : []);
 const inventoryValue = Number(stockTotals?.inventory_value ?? products.reduce((sum, product) => sum + product.stock * product.price, 0));
 const restockCount = reportData?.restock
  ? restockRows.length
  : products.filter(product => product.stock <= product.min).length;
 const reportMessage = [
  'Ringkasan Laporan Persediaan Toko Hijab Sakila',
  `Periode: ${period}`,
  `Total barang masuk: ${totalIncoming} unit`,
  `Total barang keluar: ${totalOutgoing} unit`,
  `Nilai persediaan: ${money(inventoryValue)}`,
  `Varian perlu restock: ${restockCount}`
 ].join('\n');

 return (
  <>
   <PageHeading
    eyebrow="ANALISIS & PELAPORAN"
    title="Laporan persediaan"
    desc="Pantau pergerakan persediaan dan siapkan rekap operasional berkala."
    beforeAction={
     <button type="button" className="btn btn-wa" onClick={() => openWhatsAppMessage(reportMessage)}>
      <img src="/wa.jpg" alt="" aria-hidden="true" className="w-5 h-5 object-contain rounded-full" /> Kirim ke WA
     </button>
    }
    action="Pratinjau cetak"
    icon={Download}
    onAction={() => setExportPreview({ title: 'Laporan Rekapitulasi Inventaris', format: 'JSON API' })}
   />
   <div className="stats-grid report-stats">
    <Stat label="Barang masuk periode ini" value={`${totalIncoming} unit`} sub={`Total ${period}`} icon={ArrowDownToLine} tone="teal" />
    <Stat label="Barang keluar periode ini" value={`${totalOutgoing} unit`} sub={`Total ${period}`} icon={ArrowUpFromLine} tone="blue" />
    <Stat label="Nilai persediaan saat ini" value={money(inventoryValue)} sub="Kalkulasi harga satuan" icon={ShoppingBasket} tone="purple" />
    <Stat label="Perlu restock" value={`${restockCount} varian`} sub="Berdasarkan safety stock" icon={AlertTriangle} tone="amber" />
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
      <option value="Bulan Ini">Bulan Ini</option>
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
     {currentData.length === 0 && <div className="empty-state">Belum ada mutasi pada periode laporan ini.</div>}
    </div>
   </section>
   <div className="export-grid">
    {[
     ['Laporan stok', 'Ringkasan seluruh varian, stock on hand, dan safety stock', 'JSON'],
     ['Laporan mutasi', 'Riwayat kronologis barang masuk, keluar, dan adjustment', 'JSON'],
     ['Kebutuhan restock', 'Daftar prioritas pengadaan kerudung per pemasok', 'JSON']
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
    desc="Identitas resmi dan wewenang penuh pengelola sistem persediaan."
    action="Edit profil"
    icon={UserCog}
    onAction={() => setModal('edit_profile')}
   />
   <div className="notice-banner">
    <div><ShieldCheck size={20} /></div>
    <p>
     <strong>Sistem Dikonfigurasi Khusus Akses Pemilik (Owner)</strong><br />
     Sesi aktif memiliki akses Owner untuk mengelola persediaan dan menyetujui perubahan sesuai hak backend.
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

function AdminAccountPage({ profile, onEditProfile, onChangePassword, onLogout }) {
 return (
  <>
   <PageHeading
    eyebrow="AKUN PENGGUNA"
    title="Profil Admin / Staf Gudang"
    desc="Kelola identitas akun dan keamanan sesi kerja."
   />
   <div className="notice-banner">
    <div><ShieldCheck size={20} /></div>
    <p><strong>Akses operasional terbatas</strong><br />Anda dapat mencatat transaksi gudang dan melaporkan stok menipis. Persetujuan restock, penghapusan permanen, serta approval stock opname tetap milik Owner.</p>
    <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={onLogout}><LogOut size={14} /> Logout</button>
   </div>
   <div className="role-grid">
    <div className="panel role-card">
     <div className="role-icon admin"><Users size={19} /></div>
     <h3>Profil Saya</h3>
     <p style={{ marginBottom: '14px' }}>Informasi akun Admin/Staf Gudang yang dimuat dari backend.</p>
     <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '11px', color: '#5A3B3B' }}>
      <div><span className="muted">Nama</span><br /><strong>{profile.name}</strong></div>
      <div><span className="muted">Email</span><br /><strong>{profile.email}</strong></div>
      <div><span className="muted">Toko</span><br /><strong>{profile.storeName}</strong></div>
      <div><span className="muted">Peran</span><br /><span className="role-pill">Admin / Staf Gudang</span></div>
     </div>
     <div style={{ marginTop: '20px', display: 'grid', gap: '8px' }}>
      <button className="btn btn-secondary full-btn" onClick={onEditProfile}><UserCog size={15} /> Edit profil</button>
      <button className="btn btn-secondary full-btn" onClick={onChangePassword}><Lock size={15} /> Ubah kata sandi</button>
     </div>
    </div>
    <div className="panel role-card">
     <div className="role-icon admin"><Lock size={19} /></div>
     <h3>Hak Akses Admin</h3>
     <p>Ruang lingkup operasional sesuai matriks hak akses:</p>
     <ul>
      <li><Check size={14} />Melihat dan menambah produk tanpa edit/hapus permanen</li>
      <li><Check size={14} />Mencatat transaksi barang masuk dan keluar</li>
      <li><Check size={14} />Menginput stok fisik untuk ditinjau Owner</li>
      <li><Check size={14} />Melihat daftar produk yang stoknya menipis</li>
      <li><Check size={14} />Melihat rekap harian mutasi yang dicatat sendiri</li>
      <li><X size={14} />Tidak dapat menyetujui restock atau stock opname</li>
     </ul>
    </div>
   </div>
  </>
 );
}

createRoot(document.getElementById('root')).render(<App />);

checkHealth()
 .then(result => console.log('Backend health:', result))
 .catch(error => console.error('Backend health check failed:', error));
