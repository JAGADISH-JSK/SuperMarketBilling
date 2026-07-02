import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Plus, Minus, Trash2, Users, Boxes, FileText, 
  LogOut, Clock, Crown, User, ShieldAlert, CheckCircle, 
  Search, Sparkles, Receipt, CreditCard, QrCode, PlusCircle, 
  Printer, AlertTriangle, ArrowRight, X, ChevronRight, Star, 
  Percent, ShieldCheck, Phone, ArrowLeft, ShoppingBag
} from 'lucide-react';

// TypeScript Types
interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  stock: number;
  category: string;
  type: 'Standard' | 'Perishable';
  expiryDate: string;
}

interface Customer {
  id: string;
  name: string;
  loyaltyPoints: number;
  type: 'Regular' | 'VIP';
  fixedDiscountRate?: number;
}

interface CartItem {
  productId: string;
  quantity: number;
}

interface InvoiceItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

interface Invoice {
  invoiceId: string;
  customer: Customer | null;
  items: InvoiceItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: string;
  timestamp: string;
}

interface UserSession {
  role: 'Customer' | 'Cashier';
  user: any; 
}

export default function App() {
  // Global State
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  
  // Navigation & Search State
  const [currentTab, setCurrentTab] = useState<'pos' | 'inventory' | 'customers' | 'history' | 'rewards' | 'checkout-summary' | 'payment-details' | 'product-detail'>('pos');
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // UI Dialog/Modal/Drawer States
  const [modalProductOpen, setModalProductOpen] = useState(false);
  const [modalCustomerOpen, setModalCustomerOpen] = useState(false);
  const [modalReceiptOpen, setModalReceiptOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  
  // Login & Sign Up view state hooks
  const [loginRole, setLoginRole] = useState<'Customer' | 'Cashier'>('Customer');
  const [isSignUp, setIsSignUp] = useState(false);

  // Form Inputs
  const [newProduct, setNewProduct] = useState({
    id: '', name: '', price: '', stock: '', category: 'Fruits & Vegetables', type: 'Standard', expiryDate: ''
  });
  const [newCustomer, setNewCustomer] = useState({
    id: '', name: '', loyaltyPoints: '0', type: 'Regular', fixedDiscountRate: '10'
  });
  
  // Checkout Processing States
  const [checkoutPayment, setCheckoutPayment] = useState<'Cash' | 'Card' | 'UPI'>('Cash');
  const [cashTendered, setCashTendered] = useState('');
  const [cardDetails, setCardDetails] = useState('');
  const [upiDetails, setUpiDetails] = useState('customer@okaxis');
  const [checkoutError, setCheckoutError] = useState('');
  
  // Receipt View State
  const [activeReceipt, setActiveReceipt] = useState<Invoice | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'danger' | 'info' | null }>({
    message: '', type: null
  });

  // Fetch collections on startup & check session
  useEffect(() => {
    loadAllData();
    const sessionStr = localStorage.getItem('currentUser');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        loginSession(session.role, session.user);
      } catch (e) {
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'danger' | 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: '', type: null });
    }, 4000);
  };

  const loadAllData = async () => {
    try {
      const [resProd, resCust, resInv] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/customers'),
        fetch('/api/invoices')
      ]);
      
      const prodData = await resProd.json();
      const custData = await resCust.json();
      const invData = await resInv.json();
      
      setProducts(prodData);
      setCustomers(custData);
      setInvoices(invData);
    } catch (err: any) {
      showToast('Backend connection failed: ' + err.message, 'danger');
    }
  };

  // Sync state data whenever customers list updates
  useEffect(() => {
    if (currentUser && currentUser.role === 'Customer') {
      const freshUser = customers.find(c => c.id === currentUser.user.id);
      if (freshUser) {
        setCurrentUser({ role: 'Customer', user: freshUser });
        localStorage.setItem('currentUser', JSON.stringify({ role: 'Customer', user: freshUser }));
        setSelectedCustomer(freshUser);
      }
    }
  }, [customers]);

  // Session Logins helper
  const loginSession = (role: 'Customer' | 'Cashier', user: any) => {
    setCurrentUser({ role, user });
    localStorage.setItem('currentUser', JSON.stringify({ role, user }));
    
    if (role === 'Customer') {
      setSelectedCustomer(user);
      setCurrentTab('pos');
    } else {
      setSelectedCustomer(null);
      setCurrentTab('pos');
    }
    setCart([]);
    loadAllData();
  };

  const handleSignOut = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    setSelectedCustomer(null);
    setCart([]);
    setCartDrawerOpen(false);
    showToast('Signed out successfully', 'info');
  };

  // Cashier PIN Sign in
  const handleCashierLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pin = (document.getElementById('cashier-pin-input') as HTMLInputElement).value;
    if (pin === 'admin' || pin === 'cashier1') {
      const cashierUser = {
        id: pin,
        name: pin === 'admin' ? 'System Administrator' : 'POS Checkout Agent 1'
      };
      loginSession('Cashier', cashierUser);
      showToast(`POS console unlocked for ${cashierUser.name}`, 'success');
    } else {
      showToast('Incorrect access code. Enter "admin" or "cashier1".', 'danger');
    }
  };

  // Customer ID Sign in
  const handleCustomerLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = (document.getElementById('customer-username-input') as HTMLInputElement).value.trim();
    const password = (document.getElementById('customer-password-input') as HTMLInputElement).value;
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        loginSession('Customer', data.customer);
        showToast(`Welcome back, ${data.customer.name}!`, 'success');
      } else {
        showToast(data.error || 'Invalid username or password', 'danger');
      }
    } catch (err: any) {
      showToast('Login failed: ' + err.message, 'danger');
    }
  };

  // Customer Sign Up
  const handleCustomerRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = (document.getElementById('reg-cust-username') as HTMLInputElement).value.trim();
    const name = (document.getElementById('reg-cust-name') as HTMLInputElement).value.trim();
    const password = (document.getElementById('reg-cust-password') as HTMLInputElement).value;
    const tier = (document.querySelector('input[name="reg-cust-tier"]:checked') as HTMLInputElement).value;
    
    const payload = {
      id,
      name,
      type: tier,
      loyaltyPoints: 0,
      fixedDiscountRate: tier === 'VIP' ? 10.0 : 0.0,
      password
    };

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Account created successfully! Please sign in with your credentials.', 'success');
        setIsSignUp(false);
        
        setTimeout(() => {
          const userVal = document.getElementById('customer-username-input') as HTMLInputElement;
          if (userVal) {
            userVal.value = id;
            userVal.focus();
          }
        }, 150);
      } else {
        showToast(data.error || 'Failed to register profile', 'danger');
      }
    } catch (err: any) {
      showToast('Register failed: ' + err.message, 'danger');
    }
  };

  // Cart operations
  const addToCart = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock <= 0) return;

    const existing = cart.find(item => item.productId === productId);
    if (existing) {
      if (existing.quantity >= product.stock) {
        showToast(`Only ${product.stock} units available in stock.`, 'info');
        return;
      }
      setCart(cart.map(item => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { productId, quantity: 1 }]);
    }
  };

  const changeQuantity = (productId: string, delta: number) => {
    const item = cart.find(i => i.productId === productId);
    if (!item) return;
    const prod = products.find(p => p.id === productId);
    
    if (delta > 0 && prod && item.quantity >= prod.stock) {
      showToast(`Only ${prod.stock} units in stock.`, 'info');
      return;
    }

    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
      setCart(cart.filter(i => i.productId !== productId));
    } else {
      setCart(cart.map(i => i.productId === productId ? { ...i, quantity: nextQty } : i));
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(i => i.productId !== productId));
  };

  // Calculation formulas
  const calculateTotals = () => {
    let subtotal = 0;
    cart.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        subtotal += prod.price * item.quantity;
      }
    });

    let discount = 0;
    if (selectedCustomer) {
      const cust = selectedCustomer;
      if (cust.type === 'VIP') {
        let rate = cust.fixedDiscountRate || 10;
        if (cust.loyaltyPoints > 200) rate += 5; 
        discount = subtotal * (rate / 100);
      } else if (cust.type === 'Regular' && cust.loyaltyPoints > 100) {
        discount = subtotal * 0.02; 
      }
    }

    const taxable = subtotal - discount;
    const tax = taxable * 0.08; 
    const total = taxable + tax;

    return { subtotal, discount, tax, total };
  };

  const { subtotal, discount, tax, total } = calculateTotals();

  // Add Product form handler
  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.id || !newProduct.name || !newProduct.price || !newProduct.stock) {
      showToast('Please fill all required fields.', 'danger');
      return;
    }
    
    const payload = {
      id: newProduct.id,
      name: newProduct.name,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock),
      category: newProduct.category,
      type: newProduct.type,
      expiryDate: newProduct.type === 'Perishable' ? newProduct.expiryDate : 'N/A'
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Product ${newProduct.name} saved successfully!`, 'success');
        setModalProductOpen(false);
        loadProducts();
      } else {
        showToast(data.error, 'danger');
      }
    } catch (err: any) {
      showToast('Save failed: ' + err.message, 'danger');
    }
  };

  const loadProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Remove product "${name}" from inventory?`)) return;
    try {
      const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`Product "${name}" deleted.`, 'success');
        loadProducts();
      } else {
        showToast(data.error, 'danger');
      }
    } catch (e: any) {
      showToast('Delete failed: ' + e.message, 'danger');
    }
  };

  // Add Customer form handler
  const handleAddCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.id || !newCustomer.name) {
      showToast('Please fill all customer inputs.', 'danger');
      return;
    }

    const payload = {
      id: newCustomer.id,
      name: newCustomer.name,
      loyaltyPoints: parseInt(newCustomer.loyaltyPoints) || 0,
      type: newCustomer.type,
      fixedDiscountRate: newCustomer.type === 'VIP' ? parseFloat(newCustomer.fixedDiscountRate) : 0.0
    };

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Customer ${newCustomer.name} registered!`, 'success');
        setModalCustomerOpen(false);
        loadAllData();
      } else {
        showToast(data.error, 'danger');
      }
    } catch (err: any) {
      showToast('Save failed: ' + err.message, 'danger');
    }
  };

  // Perform checkout action
  const handleCompleteCheckout = async () => {
    if (checkoutPayment === 'Cash') {
      const tendered = parseFloat(cashTendered) || 0;
      if (tendered < total) {
        setCheckoutError('Cash tendered is less than amount payable.');
        return;
      }
    } else if (checkoutPayment === 'Card') {
      if (cardDetails.trim().length < 12) {
        setCheckoutError('Please enter a valid card number.');
        return;
      }
    } else if (checkoutPayment === 'UPI') {
      if (!upiDetails.includes('@')) {
        setCheckoutError('Please enter a valid UPI ID (e.g. name@okaxis).');
        return;
      }
    }

    const payload = {
      customerId: selectedCustomer ? selectedCustomer.id : '',
      paymentType: checkoutPayment,
      cashTendered: checkoutPayment === 'Cash' ? parseFloat(cashTendered) : 0.0,
      paymentDetail: checkoutPayment === 'Cash' ? '' : (checkoutPayment === 'Card' ? cardDetails : upiDetails),
      items: cart.map(i => ({
        productId: i.productId,
        quantity: i.quantity
      }))
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setCurrentTab('pos');
        showToast('Checkout transaction completed successfully!', 'success');
        setCart([]);
        await loadAllData();
        setActiveReceipt(data.invoice);
        setModalReceiptOpen(true);
      } else {
        setCheckoutError(data.error);
      }
    } catch (err: any) {
      setCheckoutError('Server error: ' + err.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Filter products by category and search
  const filteredProducts = products.filter(p => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // Calculate change due
  const changeDue = Math.max(0, (parseFloat(cashTendered) || 0) - total);

  // E-commerce mock assets mapper
  const getProductImage = (name: string, category: string) => {
    const n = name.toLowerCase();
    if (n.includes('milk')) return 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80';
    if (n.includes('bread')) return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80';
    if (n.includes('strawberr')) return 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=300&q=80';
    if (n.includes('avocado')) return 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=300&q=80';
    if (n.includes('yogurt')) return 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=300&q=80';
    if (n.includes('sauce')) return 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=300&q=80';
    if (n.includes('cheese')) return 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?auto=format&fit=crop&w=300&q=80';
    
    const cat = category.toLowerCase();
    if (cat.includes('dairy') || cat.includes('egg')) return 'https://images.unsplash.com/photo-1527018601619-a508a2be00cd?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('produce') || cat.includes('fruit') || cat.includes('vegetable')) return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('rice') || cat.includes('atta') || cat.includes('grain')) return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('puls') || cat.includes('dry')) return 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('snack') || cat.includes('sweet') || cat.includes('choc')) return 'https://images.unsplash.com/photo-1599490659213-e2b9527ad087?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('beverage') || cat.includes('tea') || cat.includes('coffee')) return 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('spice') || cat.includes('oil') || cat.includes('condiment')) return 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=300&q=80';
    if (cat.includes('bakery')) return 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80';
    return 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=300&q=80'; 
  };

  const getProductRating = (id: string) => {
    let sum = 0;
    for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
    const score = 4.1 + ((sum % 9) / 10.0);
    const reviews = 25 + (sum % 230);
    return { score: score.toFixed(1), reviews };
  };

  const getProductBrand = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('fruit') || c.includes('vegetable')) return 'Daily Fresh';
    if (c.includes('dairy') || c.includes('egg')) return 'Apex Farms';
    if (c.includes('rice') || c.includes('atta') || c.includes('grain')) return 'Mother Grain';
    if (c.includes('puls') || c.includes('dry')) return 'NutriPack';
    if (c.includes('snack') || c.includes('choc') || c.includes('sweet')) return 'SavorBite';
    if (c.includes('beverage') || c.includes('tea') || c.includes('coffee')) return 'HydraBrew';
    if (c.includes('spice') || c.includes('oil') || c.includes('condiment')) return 'SpiceHeritage';
    if (c.includes('bakery')) return 'Baker\'s Choice';
    return 'Household Safe';
  };

  const getCategoryMetaData = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes('fruit') || c.includes('vegetable')) {
      return {
        icon: <Star className="w-5 h-5 text-amber-600 animate-pulse" />,
        desc: 'Fresh farm produce',
        bg: 'bg-amber-50'
      };
    }
    if (c.includes('dairy') || c.includes('egg')) {
      return {
        icon: <Sparkles className="w-5 h-5 text-blue-600" />,
        desc: 'Milk, butter, cheese',
        bg: 'bg-blue-50'
      };
    }
    if (c.includes('rice') || c.includes('atta') || c.includes('grain')) {
      return {
        icon: <Boxes className="w-5 h-5 text-emerald-600" />,
        desc: 'Flour and grains',
        bg: 'bg-emerald-50'
      };
    }
    if (c.includes('puls') || c.includes('dry')) {
      return {
        icon: <Crown className="w-5 h-5 text-indigo-600" />,
        desc: 'Nuts and lentils',
        bg: 'bg-indigo-50'
      };
    }
    if (c.includes('snack') || c.includes('choc') || c.includes('sweet')) {
      return {
        icon: <Percent className="w-5 h-5 text-rose-600" />,
        desc: 'Chips and sweets',
        bg: 'bg-rose-50'
      };
    }
    if (c.includes('beverage') || c.includes('tea') || c.includes('coffee')) {
      return {
        icon: <Phone className="w-5 h-5 text-sky-600" />,
        desc: 'Drinks and mixes',
        bg: 'bg-sky-50'
      };
    }
    if (c.includes('spice') || c.includes('oil') || c.includes('condiment')) {
      return {
        icon: <Sparkles className="w-5 h-5 text-orange-600" />,
        desc: 'Cooking oils, masalas',
        bg: 'bg-orange-50'
      };
    }
    if (c.includes('bakery')) {
      return {
        icon: <Crown className="w-5 h-5 text-yellow-600" />,
        desc: 'Breads and croissants',
        bg: 'bg-yellow-50'
      };
    }
    return {
      icon: <Boxes className="w-5 h-5 text-slate-600" />,
      desc: 'Home essentials',
      bg: 'bg-slate-100'
    };
  };

  const getProductDescription = (name: string, category: string) => {
    return `Experience the premium, natural quality of our ${name}. Carefully sourced from ethical local growers, this item is packed fresh and delivered under strict quality standards. Perfect for standard household use, storing at optimal temperature-controlled depots to preserve raw nutrients and ensure premium flavor. Category: ${category}.`;
  };

  // If not logged in, render the login card overlay
  if (!currentUser) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-slate-50 text-slate-800 p-4 relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-70"></div>
        
        <div className="w-full max-w-[480px] bg-white border border-slate-200/85 rounded-2xl p-9 shadow-xl relative z-10 flex flex-col gap-6">
          <div className="text-center flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/10 mb-2">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Apex Fresh Portal</h2>
            <p className="text-base text-slate-500 font-medium">Secure Billing & Loyalty Rewards Portal</p>
          </div>

          {/* Role selector */}
          <div className="flex gap-2 p-1 bg-slate-100 border border-slate-200 rounded-xl">
            <button 
              type="button"
              onClick={() => { setLoginRole('Customer'); setIsSignUp(false); }}
              className={`flex-grow py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${loginRole === 'Customer' ? 'bg-white text-emerald-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-850'}`}
            >
              <User className="w-4.5 h-4.5" /> Customer Portal
            </button>
            <button 
              type="button"
              onClick={() => { setLoginRole('Cashier'); }}
              className={`flex-grow py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${loginRole === 'Cashier' ? 'bg-white text-emerald-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-850'}`}
            >
              <ShieldAlert className="w-4.5 h-4.5" /> Cashier Mode
            </button>
          </div>

          {/* Customer Login Panel */}
          {loginRole === 'Customer' ? (
            <div className="flex flex-col gap-5">
              <div className="flex border-b border-slate-200">
                <button 
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className={`flex-1 pb-3.5 text-sm font-bold uppercase transition-all border-b-2 cursor-pointer ${!isSignUp ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                  Sign In
                </button>
                <button 
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className={`flex-1 pb-3.5 text-sm font-bold uppercase transition-all border-b-2 cursor-pointer ${isSignUp ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                  Create Account
                </button>
              </div>

              {!isSignUp ? (
                <form onSubmit={handleCustomerLoginSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Username / Member ID</label>
                    <input 
                      type="text" 
                      id="customer-username-input"
                      className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-base outline-none transition-all"
                      placeholder="Enter your username (e.g. C001)"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                    <input 
                      type="password" 
                      id="customer-password-input"
                      className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-base outline-none transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 text-base transition-all cursor-pointer mt-2">
                    Sign In to Store
                  </button>
                  <div className="text-center text-xs text-slate-400 leading-normal border-t border-slate-100 pt-4 mt-2">
                    Default accounts: <code className="text-slate-600 font-bold">C001</code>, <code className="text-slate-600 font-bold">C002</code> (Password: <code className="text-slate-500">password123</code>)
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCustomerRegisterSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Create Username / ID</label>
                    <input 
                      type="text" 
                      id="reg-cust-username"
                      className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-base outline-none transition-all"
                      placeholder="Choose a username (e.g., C100)"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                    <input 
                      type="text" 
                      id="reg-cust-name"
                      className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-base outline-none transition-all"
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Create Password</label>
                    <input 
                      type="password" 
                      id="reg-cust-password"
                      className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-base outline-none transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Membership Tier Type</label>
                    <div className="flex flex-col gap-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <label className="flex items-center gap-3 text-sm text-slate-600 cursor-pointer">
                        <input type="radio" name="reg-cust-tier" value="Regular" defaultChecked className="accent-emerald-600 w-4 h-4" />
                        <span>Regular Member (loyalty benefits active)</span>
                      </label>
                      <label className="flex items-center gap-3 text-sm text-slate-600 cursor-pointer">
                        <input type="radio" name="reg-cust-tier" value="VIP" className="accent-emerald-600 w-4 h-4" />
                        <span>VIP Member (flat base discount benefits)</span>
                      </label>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 text-base transition-all cursor-pointer mt-2">
                    Create Account
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleCashierLoginSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cashier PIN Code</label>
                <input 
                  type="password" 
                  id="cashier-pin-input"
                  className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-lg outline-none transition-all text-center tracking-widest text-slate-800"
                  placeholder="••••"
                  required
                />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 text-base transition-all cursor-pointer mt-2">
                Unlock Cashier Console
              </button>
              <div className="text-center text-xs text-slate-400 border-t border-slate-100 pt-4 mt-2">
                Staff codes: <code className="text-slate-600 font-bold">admin</code> or <code className="text-slate-600 font-bold">cashier1</code>
              </div>
            </form>
          )}
        </div>

        {toast.type && (
          <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl border shadow-xl flex items-center gap-3 z-[100] transition-all animate-bounce ${toast.type === 'success' ? 'bg-white border-emerald-500/30 text-emerald-600' : toast.type === 'danger' ? 'bg-white border-rose-500/30 text-rose-500' : 'bg-white border-indigo-500/30 text-indigo-500'}`}>
            <CheckCircle className="w-5.5 h-5.5" />
            <span className="text-base font-semibold">{toast.message}</span>
          </div>
        )}
      </div>
    );
  }

  const isCashier = currentUser.role === 'Cashier';
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen w-screen flex flex-col bg-slate-50 text-slate-850 font-sans relative overflow-x-hidden">
      
      {/* 1. Header (Sticky) */}
      <header className="sticky top-0 bg-white border-b border-slate-200/80 h-22 px-10 flex items-center justify-between z-30 shadow-sm shrink-0">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-4.5 cursor-pointer" onClick={() => setCurrentTab('pos')}>
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/10">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">Apex <span className="text-emerald-600">Fresh</span></span>
          </div>

          <nav className="flex items-center gap-1 bg-slate-100 p-2 rounded-xl border border-slate-200/50">
            {isCashier ? (
              <>
                <button 
                  onClick={() => setCurrentTab('pos')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'pos' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <ShoppingCart className="w-4 h-4" /> Cashier POS
                </button>
                <button 
                  onClick={() => setCurrentTab('inventory')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'inventory' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <Boxes className="w-4 h-4" /> Inventory
                </button>
                <button 
                  onClick={() => setCurrentTab('customers')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'customers' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <Users className="w-4 h-4" /> Customers
                </button>
                <button 
                  onClick={() => setCurrentTab('history')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'history' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <FileText className="w-4 h-4" /> Invoices Log
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setCurrentTab('pos')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'pos' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <ShoppingCart className="w-4 h-4" /> Shop Catalog
                </button>
                <button 
                  onClick={() => setCurrentTab('rewards')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'rewards' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <Crown className="w-4 h-4" /> My Rewards
                </button>
                <button 
                  onClick={() => setCurrentTab('history')}
                  className={`py-2 px-5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${currentTab === 'history' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  <Clock className="w-4 h-4" /> Order History
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-6">
          {currentTab === 'pos' && (
            <div className="relative w-64 md:w-80">
              <Search className="w-4.5 h-4.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search fresh products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition-all text-slate-700 font-medium"
              />
            </div>
          )}

          <button 
            onClick={() => setCartDrawerOpen(true)}
            className="relative p-3 rounded-xl border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-600 hover:text-slate-800 transition-all cursor-pointer"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-white animate-in zoom-in duration-100">
                {cartItemCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
            <div className="flex flex-col text-right hidden sm:flex">
              <strong className="text-sm font-extrabold text-slate-850">{currentUser.user.name}</strong>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wide">
                {isCashier ? 'POS Agent' : `${currentUser.user.type} loyalty member`}
              </span>
            </div>
            <div className="relative group">
              <img 
                src={`https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.user.id ? currentUser.user.id.replace(/\s+/g, '') : 'admin'}`} 
                className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer shadow-sm group-hover:border-slate-300 transition-all" 
                alt="user avatar" 
              />
              <div className="absolute right-0 top-12 bg-white border border-slate-200 rounded-xl shadow-lg p-3 hidden group-hover:flex flex-col gap-1.5 w-48 z-50 animate-fade-in">
                <div className="p-2 border-b border-slate-100 flex flex-col gap-0.5 text-left">
                  <strong className="text-sm text-slate-700 truncate">{currentUser.user.name}</strong>
                  {!isCashier && (
                    <span className="text-[11px] text-emerald-600 font-extrabold">{currentUser.user.loyaltyPoints} loyalty points</span>
                  )}
                </div>
                <button 
                  onClick={handleSignOut}
                  className="w-full text-left py-2 px-3 hover:bg-rose-50 rounded-lg text-sm font-bold text-rose-500 flex items-center gap-2 cursor-pointer transition-all mt-1"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col overflow-y-auto">
        
        {/* Render Tab POS */}
        {currentTab === 'pos' && (
          <div className="flex flex-col animate-fade-in">
            <section className="bg-gradient-to-r from-emerald-800 to-emerald-950 px-12 py-12 text-white relative overflow-hidden flex flex-col justify-center min-h-[250px] shrink-0 shadow-inner">
              <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
              <div className="absolute right-10 bottom-0 top-0 w-[460px] opacity-20 bg-[url('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80')] bg-cover bg-center rounded-l-full hidden lg:block"></div>
              
              <div className="relative z-10 flex flex-col gap-2 max-w-2xl">
                <span className="bg-emerald-500/20 text-emerald-300 font-extrabold uppercase text-xs tracking-widest py-1 px-3 rounded-full border border-emerald-500/20 self-start">
                  Summer Clearance Sale
                </span>
                <h2 className="text-4xl font-black tracking-tight leading-tight">Fresh Produce & Perishable Clearance</h2>
                <p className="text-emerald-100 text-base leading-relaxed max-w-lg mt-1">
                  Enjoy up to **50% clearance discount** on perishable goods nearing expiration dates. Loyalty discounts apply automatically!
                </p>
                <div className="flex gap-3 mt-3">
                  <button 
                    onClick={() => {
                      const dairyEl = document.getElementById('dairy-shortcuts');
                      if (dairyEl) dairyEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-3 px-6 rounded-lg shadow-md cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    Shop Clearance Catalog <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Category shortcuts */}
            <section className="px-12 py-9 bg-white border-b border-slate-200/50 shrink-0" id="dairy-shortcuts">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider">Browse by Category</h3>
                {selectedCategory !== 'All' && (
                  <button 
                    onClick={() => setSelectedCategory('All')}
                    className="text-sm text-emerald-600 font-bold hover:text-emerald-700 transition-all cursor-pointer"
                  >
                    View All Products
                  </button>
                )}
              </div>

              {/* Dynamic Category List */}
              <div className="flex flex-wrap gap-4">
                <div 
                  onClick={() => setSelectedCategory('All')}
                  className={`py-3 px-5 rounded-xl border transition-all cursor-pointer select-none flex items-center gap-3.5 ${selectedCategory === 'All' ? 'border-emerald-500 bg-emerald-50/20 shadow-sm ring-1 ring-emerald-500/20' : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm'}`}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-emerald-50">
                    <ShoppingCart className="w-4.5 h-4.5 text-emerald-600" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <strong className="text-sm font-bold text-slate-800">All</strong>
                    <span className="text-[11px] text-slate-400 font-medium">{products.length} Items</span>
                  </div>
                </div>

                {Array.from(new Set(products.map(p => p.category))).map(catName => {
                  const meta = getCategoryMetaData(catName);
                  const count = products.filter(p => p.category === catName).length;
                  return (
                    <div 
                      key={catName}
                      onClick={() => setSelectedCategory(catName)}
                      className={`py-3 px-5 rounded-xl border transition-all cursor-pointer select-none flex items-center gap-3.5 ${selectedCategory === catName ? 'border-emerald-500 bg-emerald-50/20 shadow-sm ring-1 ring-emerald-500/20' : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm'}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.bg}`}>
                        {meta.icon}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <strong className="text-sm font-bold text-slate-800">{catName}</strong>
                        <span className="text-[11px] text-slate-400 font-medium">{count} Items</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Product Section */}
            <section className="px-12 py-12 flex-grow">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-black text-slate-800">{selectedCategory} Products catalog</h3>
                  <span className="text-sm text-slate-450 font-semibold">{filteredProducts.length} items available in stock</span>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-350 border border-slate-100">
                    <Search className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-750">No matching products found</h4>
                    <p className="text-sm text-slate-400 mt-1 max-w-xs leading-normal">We couldn't find anything matching your search term. Try adjusting your query or filters.</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {filteredProducts.map(p => {
                    const rating = getProductRating(p.id);
                    const brand = getProductBrand(p.category);
                    const imgUrl = getProductImage(p.name, p.category);
                    const cartItem = cart.find(item => item.productId === p.id);
                    const qtyInCart = cartItem ? cartItem.quantity : 0;
                    
                    const isLow = p.stock <= 5;
                    const isOut = p.stock <= 0;
                    const discountPct = p.originalPrice > p.price ? Math.round((1 - (p.price / p.originalPrice)) * 100) : 0;
                    
                    return (
                      <div 
                        key={p.id}
                        className={`bg-white border border-slate-200/80 hover:border-slate-350 rounded-xl p-5 flex flex-col transition-all relative ${isOut ? 'opacity-65' : 'hover:shadow-lg'}`}
                      >
                        {/* Image area - clicking opens details view */}
                        <div 
                          onClick={() => {
                            setSelectedProductForDetail(p);
                            setCurrentTab('product-detail');
                          }}
                          className="w-full h-40 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden relative shrink-0 flex items-center justify-center mb-4 cursor-pointer"
                        >
                          <img 
                            src={imgUrl} 
                            className="w-full h-full object-cover transition-all duration-300 hover:scale-105" 
                            alt={p.name} 
                          />
                          
                          {isOut ? (
                            <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                              <span className="text-[11px] font-black uppercase tracking-wider py-1 px-3 rounded-md bg-rose-600 text-white shadow-sm">
                                Out of Stock
                              </span>
                            </div>
                          ) : discountPct > 0 ? (
                            <span className="absolute top-2 left-2 text-[11px] font-black uppercase py-0.5 px-2 rounded bg-rose-600 text-white shadow-sm flex items-center gap-0.5">
                              <Percent className="w-3 h-3" /> {discountPct}% Off
                            </span>
                          ) : p.type === 'Perishable' ? (
                            <span className="absolute top-2 left-2 text-[11px] font-black uppercase py-0.5 px-2 rounded bg-amber-500 text-white shadow-sm">
                              Clearance
                            </span>
                          ) : null}
                        </div>

                        {/* Text description */}
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{brand}</span>
                        <h4 
                          onClick={() => {
                            setSelectedProductForDetail(p);
                            setCurrentTab('product-detail');
                          }}
                          className="font-bold text-sm text-slate-800 leading-snug h-10 line-clamp-2 mt-0.5 mb-2 cursor-pointer hover:text-emerald-600 transition-all"
                        >
                          {p.name}
                        </h4>
                        
                        {/* Rating row */}
                        <div className="flex items-center gap-1.5 mb-4">
                          <div className="flex items-center gap-0.5 bg-emerald-50 border border-emerald-100 py-0.5 px-2 rounded text-xs font-black text-emerald-600">
                            <Star className="w-3 h-3 fill-emerald-600" /> {rating.score}
                          </div>
                          <span className="text-xs text-slate-400 font-semibold">{rating.reviews} Reviews</span>
                        </div>

                        {/* Price & Quantity Row */}
                        <div className="flex items-end justify-between mt-auto">
                          <div className="flex flex-col">
                            {discountPct > 0 && (
                              <span className="text-xs text-slate-400 line-through">${p.originalPrice.toFixed(2)}</span>
                            )}
                            <span className="text-base font-extrabold text-slate-900">${p.price.toFixed(2)}</span>
                          </div>
                          
                          <div className="shrink-0">
                            {isOut ? (
                              <button disabled className="py-1.5 px-4 border border-slate-205 bg-slate-100 rounded-lg text-slate-400 text-xs font-bold cursor-not-allowed">Add</button>
                            ) : qtyInCart > 0 ? (
                              <div className="flex items-center gap-2 bg-emerald-600 text-white rounded-lg p-1 border border-emerald-600 shadow-sm animate-in zoom-in-95 duration-100">
                                <button 
                                  onClick={() => changeQuantity(p.id, -1)}
                                  className="w-6 h-6 rounded hover:bg-emerald-500/80 flex items-center justify-center text-white cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-sm font-black min-w-[14px] text-center">{qtyInCart}</span>
                                <button 
                                  onClick={() => changeQuantity(p.id, 1)}
                                  className="w-6 h-6 rounded hover:bg-emerald-500/80 flex items-center justify-center text-white cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => addToCart(p.id)}
                                className="py-2 px-4.5 border border-emerald-600 bg-white hover:bg-emerald-50/50 text-emerald-600 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all shadow-sm shadow-emerald-600/5 hover:scale-[1.02]"
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[3]" /> ADD
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Expiry / Low stock details tag */}
                        <div className="border-t border-slate-100 pt-2 mt-4 flex items-center justify-between text-[11px]">
                          <span className={`font-semibold ${isLow ? 'text-rose-500 font-extrabold' : 'text-slate-400'}`}>
                            Stock: {p.stock} units
                          </span>
                          {p.type === 'Perishable' && (
                            <span className="text-amber-500 font-bold uppercase">Clearance active</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab Product Details (Dedicated Page) */}
        {currentTab === 'product-detail' && selectedProductForDetail && (() => {
          const p = selectedProductForDetail;
          const rating = getProductRating(p.id);
          const brand = getProductBrand(p.category);
          const imgUrl = getProductImage(p.name, p.category);
          const desc = getProductDescription(p.name, p.category);
          const cartItem = cart.find(item => item.productId === p.id);
          const qtyInCart = cartItem ? cartItem.quantity : 0;
          const isOut = p.stock <= 0;
          const discountPct = p.originalPrice > p.price ? Math.round((1 - (p.price / p.originalPrice)) * 100) : 0;

          return (
            <div className="px-10 py-12 max-w-5xl mx-auto w-full animate-fade-in">
              <button 
                onClick={() => setCurrentTab('pos')}
                className="py-2.5 px-4 mb-6 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 hover:text-slate-900 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all shadow-sm"
              >
                <ArrowLeft className="w-4.5 h-4.5" /> Back to Store Catalog
              </button>

              <div className="bg-white border border-slate-200 rounded-2xl p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10 shadow-sm">
                
                {/* Left side: Large picture */}
                <div className="flex flex-col gap-4">
                  <div className="w-full h-80 md:h-[380px] rounded-2xl bg-slate-50 border border-slate-150 overflow-hidden flex items-center justify-center relative shadow-inner">
                    <img src={imgUrl} className="w-full h-full object-cover" alt={p.name} />
                    {isOut ? (
                      <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="text-sm font-black uppercase tracking-wider py-1.5 px-4 rounded-lg bg-rose-600 text-white shadow-sm">
                          Out of Stock
                        </span>
                      </div>
                    ) : discountPct > 0 ? (
                      <span className="absolute top-4 left-4 text-sm font-black uppercase py-1 px-2.5 rounded-lg bg-rose-600 text-white shadow-sm flex items-center gap-1">
                        <Percent className="w-4 h-4" /> {discountPct}% OFF
                      </span>
                    ) : null}
                  </div>
                  
                  {/* Assured tag */}
                  <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                    <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div className="flex flex-col">
                      <strong className="text-xs text-slate-800 font-extrabold">Apex Assured Quality</strong>
                      <span className="text-[11px] text-slate-500 font-medium">100% replacement guarantee if damaged or expired.</span>
                    </div>
                  </div>
                </div>

                {/* Right side: Information and options */}
                <div className="flex flex-col gap-6">
                  <div>
                    <span className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">{brand}</span>
                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight mt-1">{p.name}</h2>
                    <span className="text-xs text-slate-450 mt-1 block font-semibold">SKU ID: {p.id} | Department: {p.category}</span>
                  </div>

                  {/* Rating row */}
                  <div className="flex items-center gap-2 border-y border-slate-100 py-3.5">
                    <div className="flex items-center gap-0.5 bg-emerald-50 border border-emerald-100 py-1 px-2.5 rounded-lg text-sm font-black text-emerald-600">
                      <Star className="w-4.5 h-4.5 fill-emerald-600" /> {rating.score}
                    </div>
                    <span className="text-sm text-slate-400 font-semibold">{rating.reviews} Customer Ratings & Verified Reviews</span>
                  </div>

                  {/* Pricing detail */}
                  <div className="flex items-baseline gap-3">
                    {discountPct > 0 && (
                      <span className="text-sm text-slate-400 line-through">${p.originalPrice.toFixed(2)}</span>
                    )}
                    <span className="text-3xl font-black text-slate-950">${p.price.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Inclusive of all local taxes</span>
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <strong className="text-sm font-bold text-slate-805">Product Description</strong>
                    <p className="text-sm text-slate-500 leading-relaxed font-medium">
                      {desc}
                    </p>
                  </div>

                  {/* Stock status */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Stock Availability</span>
                      <strong className="text-sm text-slate-800">{p.stock} Units remaining in aisle</strong>
                    </div>
                    {p.type === 'Perishable' ? (
                      <span className="bg-rose-50 border border-rose-100 text-rose-500 font-bold py-1 px-3 rounded-lg text-xs">
                        Expiry Alert: {p.expiryDate}
                      </span>
                    ) : (
                      <span className="bg-emerald-50 border border-emerald-100 text-emerald-600 font-bold py-1 px-3 rounded-lg text-xs">
                        Standard Shelf Life
                      </span>
                    )}
                  </div>

                  {/* Quantity and Actions */}
                  <div className="flex gap-4 items-center border-t border-slate-100 pt-6 mt-2">
                    {isOut ? (
                      <button disabled className="flex-1 bg-slate-100 border border-slate-200 text-slate-400 font-bold py-3.5 px-6 rounded-xl cursor-not-allowed text-center text-sm">
                        Temporarily Out of Stock
                      </button>
                    ) : qtyInCart > 0 ? (
                      <div className="flex items-center gap-4 border border-emerald-500 bg-emerald-50/15 p-2 rounded-xl">
                        <button 
                          onClick={() => changeQuantity(p.id, -1)}
                          className="w-9 h-9 rounded-lg hover:bg-emerald-600/10 flex items-center justify-center text-emerald-600 cursor-pointer"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="text-base font-black min-w-[20px] text-center text-slate-800">{qtyInCart}</span>
                        <button 
                          onClick={() => changeQuantity(p.id, 1)}
                          className="w-9 h-9 rounded-lg hover:bg-emerald-600/10 flex items-center justify-center text-emerald-600 cursor-pointer"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => addToCart(p.id)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 text-sm cursor-pointer transition-all active:scale-[0.99]"
                      >
                        <ShoppingCart className="w-4.5 h-4.5" /> Add to Cart
                      </button>
                    )}
                    
                    {!isOut && (
                      <button 
                        onClick={() => {
                          if (qtyInCart === 0) addToCart(p.id);
                          setCurrentTab('checkout-summary');
                        }}
                        className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm cursor-pointer transition-all active:scale-[0.99]"
                      >
                        <ShoppingBag className="w-4.5 h-4.5" /> Buy Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Tab Checkout Summary (Dedicated Page) */}
        {currentTab === 'checkout-summary' && (
          <div className="px-10 py-12 max-w-4xl mx-auto w-full animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col gap-6 p-8">
              <div className="border-b border-slate-100 pb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Your Checkout Summary</h2>
                  <p className="text-sm text-slate-450 font-semibold mt-0.5">Please review your grocery items and total subtotal before proceeding to payment.</p>
                </div>
                <button 
                  onClick={() => setCurrentTab('pos')}
                  className="py-2 px-4 border border-slate-205 bg-white hover:bg-slate-50 text-slate-650 hover:text-slate-900 text-sm font-bold rounded-xl transition-all cursor-pointer"
                >
                  Shop More
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 gap-4 text-slate-450">
                  <ShoppingCart className="w-14 h-14 text-slate-200" />
                  <div>
                    <strong className="text-base text-slate-700 block">Your shopping cart is empty</strong>
                    <span className="text-sm text-slate-400 mt-1 block">Go back to the store catalog to add fresh products.</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* Items List */}
                  <div className="flex flex-col gap-4">
                    {cart.map(item => {
                      const prod = products.find(p => p.id === item.productId);
                      if (!prod) return null;
                      const imgUrl = getProductImage(prod.name, prod.category);
                      const brand = getProductBrand(prod.category);
                      
                      return (
                        <div key={item.productId} className="flex items-center gap-4 bg-slate-50 border border-slate-200/50 p-4 rounded-xl shadow-sm">
                          <img src={imgUrl} className="w-16 h-16 rounded-xl object-cover border border-slate-200/60 shrink-0 bg-white" alt="product thumbnail" />
                          
                          <div className="flex-grow min-w-0 flex flex-col">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{brand}</span>
                            <strong className="text-base text-slate-800 truncate block font-bold leading-normal mt-0.5">{prod.name}</strong>
                            <span className="text-xs text-slate-500 mt-0.5">${prod.price.toFixed(2)} per unit</span>
                          </div>

                          <div className="flex items-center gap-2 bg-white border border-slate-200 p-0.5 rounded-lg shrink-0 shadow-sm">
                            <button onClick={() => changeQuantity(item.productId, -1)} className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-850 cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                            <span className="text-sm font-black min-w-[14px] text-center text-slate-700">{item.quantity}</span>
                            <button onClick={() => changeQuantity(item.productId, 1)} className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-850 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 pl-2">
                            <strong className="text-sm font-black text-slate-800 min-w-[55px] text-right">
                              ${(prod.price * item.quantity).toFixed(2)}
                            </strong>
                            <button onClick={() => removeFromCart(item.productId)} className="text-slate-450 hover:text-rose-500 cursor-pointer transition-all"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Loyalty discount selection */}
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col gap-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Associated Loyalty Profile</label>
                    {isCashier ? (
                      <select 
                        value={selectedCustomer ? selectedCustomer.id : ''}
                        onChange={(e) => {
                          const id = e.target.value;
                          setSelectedCustomer(id ? customers.find(c => c.id === id) || null : null);
                        }}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl py-3 px-3 text-sm text-slate-700 font-medium outline-none cursor-pointer"
                      >
                        <option value="">Guest Checkout (No loyalty discounts)</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({c.type} Member - {c.loyaltyPoints} pts)</option>
                        ))}
                      </select>
                    ) : (
                      <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between text-sm">
                        <strong className="text-slate-800">{currentUser.user.name} ({currentUser.user.type})</strong>
                        <span className="text-emerald-600 font-bold">{currentUser.user.loyaltyPoints} loyalty points available</span>
                      </div>
                    )}
                  </div>

                  {/* Calculations and navigation */}
                  <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col gap-4 mt-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 pb-2">Invoice breakdown</h3>
                    <div className="flex flex-col gap-3 text-sm text-slate-650">
                      <div className="flex justify-between">
                        <span>Items Subtotal</span>
                        <strong className="text-slate-800">${subtotal.toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between text-emerald-600 font-semibold">
                        <span>Loyalty Discount strategy applied</span>
                        <strong>-${discount.toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>GST Tax (8%)</span>
                        <strong className="text-slate-800">${tax.toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 border-dashed pt-4 mt-2 text-base font-extrabold text-slate-800">
                        <span>Total Payable Amount</span>
                        <span className="text-xl font-black text-emerald-600">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 mt-4">
                    <button 
                      onClick={() => setCurrentTab('pos')}
                      className="flex-1 py-3.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 hover:text-slate-900 rounded-xl text-sm font-bold transition-all text-center cursor-pointer"
                    >
                      Cancel & Back
                    </button>
                    <button 
                      onClick={() => {
                        setCurrentTab('payment-details');
                        setCheckoutError('');
                        setCashTendered(Math.ceil(total).toString());
                      }}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/10 text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                    >
                      Proceed to Payment Method <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Payment Details (Dedicated Page) */}
        {currentTab === 'payment-details' && (
          <div className="px-10 py-12 max-w-4xl mx-auto w-full animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col gap-6 p-8">
              <div className="border-b border-slate-100 pb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Select & Complete Payment</h2>
                  <p className="text-sm text-slate-450 font-semibold mt-0.5">Please choose a method and fill in required transaction fields.</p>
                </div>
                <button 
                  onClick={() => setCurrentTab('checkout-summary')}
                  className="py-2 px-4 border border-slate-205 bg-white hover:bg-slate-50 text-slate-655 hover:text-slate-900 text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Cart
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-8">
                {/* Method inputs */}
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Method Option</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['Cash', 'Card', 'UPI'] as const).map(method => (
                        <button 
                          key={method}
                          type="button"
                          onClick={() => { setCheckoutPayment(method); setCheckoutError(''); }}
                          className={`py-4 border rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-2.5 cursor-pointer transition-all ${checkoutPayment === method ? 'border-emerald-600 bg-emerald-50/15 text-emerald-600 shadow-sm' : 'border-slate-200 bg-slate-55 hover:border-slate-300 text-slate-500 hover:text-slate-700'}`}
                        >
                          {method === 'Cash' ? <ShoppingCart className="w-5 h-5" /> : method === 'Card' ? <CreditCard className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
                          <span>{method}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl min-h-[160px] flex flex-col justify-center gap-4">
                    {checkoutPayment === 'Cash' && (
                      <div className="flex flex-col gap-4 animate-in fade-in duration-100">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cash Tendered ($)</label>
                          <input 
                            type="number" 
                            step="0.01"
                            min="0"
                            value={cashTendered} 
                            onChange={(e) => setCashTendered(e.target.value)}
                            className="w-full bg-white border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl py-3.5 px-4 text-center font-black text-xl outline-none transition-all text-slate-800"
                            placeholder="0.00" 
                          />
                        </div>
                        <div className="flex justify-between items-center border-t border-slate-200/60 pt-3">
                          <span className="text-xs text-slate-500 font-semibold">Change Due back:</span>
                          <h2 className="text-xl font-black text-emerald-600">${changeDue.toFixed(2)}</h2>
                        </div>
                      </div>
                    )}

                    {checkoutPayment === 'Card' && (
                      <div className="flex flex-col gap-4 animate-in fade-in duration-100">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Card Number</label>
                          <input 
                            type="text" 
                            value={cardDetails}
                            onChange={(e) => setCardDetails(e.target.value)}
                            className="w-full bg-white border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl py-3 px-3.5 text-base outline-none transition-all text-center tracking-widest text-slate-700 font-medium"
                            placeholder="1234 5678 1234 5678" 
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Expiry</label>
                            <input type="text" className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-center outline-none text-slate-700" placeholder="MM/YY" />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">CVV</label>
                            <input type="password" className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-center outline-none" placeholder="***" />
                          </div>
                        </div>
                      </div>
                    )}

                    {checkoutPayment === 'UPI' && (
                      <div className="flex flex-col items-center gap-4 text-center animate-in fade-in duration-100">
                        <div className="w-16 h-16 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-400 text-5xl shadow-sm">
                          <QrCode className="w-9 h-9 text-slate-400" />
                        </div>
                        <div className="flex flex-col gap-1.5 w-full text-left">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">UPI Virtual Payment ID</label>
                          <input 
                            type="text" 
                            value={upiDetails}
                            onChange={(e) => setUpiDetails(e.target.value)}
                            className="w-full bg-white border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-xl py-3 px-3.5 text-base outline-none transition-all text-slate-700 font-medium"
                            placeholder="e.g. member@okaxis" 
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {checkoutError && (
                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-semibold flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 shrink-0" />
                      <span>{checkoutError}</span>
                    </div>
                  )}
                </div>

                {/* Subtotals & Pay Action */}
                <div className="bg-slate-50/50 p-6 border border-slate-200 rounded-2xl flex flex-col justify-between">
                  <div className="flex flex-col gap-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/60 pb-2">Bill Summary</h4>
                    <div className="flex flex-col gap-3 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Items Subtotal</span>
                        <strong className="text-slate-800">${subtotal.toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between text-emerald-600">
                        <span>Loyalty Discount</span>
                        <strong>-${discount.toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>GST Tax (8%)</span>
                        <strong className="text-slate-800">${tax.toFixed(2)}</strong>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 border-dashed pt-4 mt-2 text-sm font-extrabold text-slate-800">
                        <span>Total Payable</span>
                        <span className="text-lg font-black text-emerald-600">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3.5 mt-8">
                    <button 
                      onClick={handleCompleteCheckout}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-4 rounded-xl shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2.5 text-sm cursor-pointer transition-all active:scale-[0.99]"
                    >
                      <CheckCircle className="w-5 h-5" /> Pay & Place Order
                    </button>
                    <button 
                      type="button"
                      onClick={() => setCurrentTab('checkout-summary')}
                      className="w-full py-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold rounded-xl text-slate-500 transition-all cursor-pointer text-center"
                    >
                      Go Back to Review
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Customers List */}
        {currentTab === 'customers' && isCashier && (
          <div className="px-12 py-10">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-800">Members Directory</h3>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Manage customer loyalty accounts and benefits</p>
                </div>
                <button 
                  onClick={() => {
                    setNewCustomer({ id: '', name: '', loyaltyPoints: '0', type: 'Regular', fixedDiscountRate: '10' });
                    setModalCustomerOpen(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all"
                >
                  <PlusCircle className="w-4.5 h-4.5" /> Register Customer
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                      <th className="py-4.5 px-6">Customer Username</th>
                      <th className="py-4.5 px-6">Name</th>
                      <th className="py-4.5 px-6">Membership Tier</th>
                      <th className="py-4.5 px-6">Loyalty Points</th>
                      <th className="py-4.5 px-6">Discount Strategy Benefit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map(c => {
                      let activeBenefit = "No discount benefit";
                      if (c.type === 'VIP') {
                        const baseRate = c.fixedDiscountRate || 10;
                        activeBenefit = c.loyaltyPoints > 200 ? `VIP Benefit: ${baseRate}% + 5% loyalty boost (${baseRate + 5}% total)` : `VIP base benefit: ${baseRate}% off`;
                      } else if (c.type === 'Regular' && c.loyaltyPoints > 100) {
                        activeBenefit = "Regular loyalty benefit: 2% off";
                      }
                      
                      return (
                        <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/30 text-slate-600 text-xs transition-all">
                          <td className="py-4.5 px-6 font-bold text-slate-700">{c.id}</td>
                          <td className="py-4.5 px-6 font-semibold text-slate-800">{c.name}</td>
                          <td className="py-4.5 px-6">
                            <span className={`uppercase text-[10px] font-black py-0.5 px-2.5 rounded-md ${c.type === 'VIP' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                              {c.type} Member
                            </span>
                          </td>
                          <td className="py-4.5 px-6 font-bold text-slate-805">{c.loyaltyPoints} points</td>
                          <td className="py-4.5 px-6 text-slate-400 font-medium">{activeBenefit}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab Inventory Manager */}
        {currentTab === 'inventory' && isCashier && (
          <div className="px-12 py-10">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-800">Inventory Database</h3>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Control store products pricing, types and stocks</p>
                </div>
                <button 
                  onClick={() => {
                    setNewProduct({ id: '', name: '', price: '', stock: '', category: 'Fruits & Vegetables', type: 'Standard', expiryDate: '' });
                    setModalProductOpen(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all"
                >
                  <PlusCircle className="w-4.5 h-4.5" /> Add Product Card
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                      <th className="py-4.5 px-6">ID</th>
                      <th className="py-4.5 px-6">Product Title</th>
                      <th className="py-4.5 px-6">Category</th>
                      <th className="py-4.5 px-6">Type</th>
                      <th className="py-4.5 px-6">Price</th>
                      <th className="py-4.5 px-6">Stock</th>
                      <th className="py-4.5 px-6">Expiration Detail</th>
                      <th className="py-4.5 px-6 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => {
                      const isLow = p.stock <= 5;
                      const hasCleared = p.originalPrice > p.price;
                      
                      return (
                        <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/30 text-slate-600 text-xs transition-all">
                          <td className="py-4.5 px-6 font-bold text-slate-505">{p.id}</td>
                          <td className="py-4.5 px-6 font-semibold text-slate-800">{p.name}</td>
                          <td className="py-4.5 px-6">
                            <span className="py-0.5 px-2.5 rounded bg-slate-100 border border-slate-200 text-[11px] text-slate-600 font-bold">{p.category}</span>
                          </td>
                          <td className="py-4.5 px-6">
                            <span className={`uppercase text-[10px] font-black py-0.5 px-2.5 rounded-md ${p.type === 'Perishable' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                              {p.type}
                            </span>
                          </td>
                          <td className="py-4.5 px-6">
                            {hasCleared && (
                              <span className="text-[11px] text-slate-400 line-through mr-1">${p.originalPrice.toFixed(2)}</span>
                            )}
                            <strong className="text-slate-800 font-extrabold">${p.price.toFixed(2)}</strong>
                          </td>
                          <td className="py-4.5 px-6">
                            <span className={`text-[11px] font-black py-0.5 px-2.5 rounded-md border ${isLow ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                              {p.stock} units
                            </span>
                          </td>
                          <td className="py-4.5 px-6">
                            {p.type === 'Perishable' ? (
                              <div className="flex flex-col gap-0.5">
                                <span className="text-rose-500 font-bold">Expires: {p.expiryDate}</span>
                                {hasCleared && (
                                  <span className="text-[10px] text-amber-500 font-bold uppercase">Clearance discount active</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">N/A</span>
                            )}
                          </td>
                          <td className="py-4.5 px-6 text-center">
                            <button onClick={() => handleDeleteProduct(p.id, p.name)} className="text-slate-400 hover:text-rose-600 transition-all cursor-pointer">
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab Invoices Log */}
        {currentTab === 'history' && (
          <div className="px-12 py-10">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col gap-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-slate-800">
                  {isCashier ? 'Past Transactions & Invoices Log' : 'My Past Orders & Invoices'}
                </h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">View and reprint past order receipts</p>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                      <th className="py-4.5 px-6">Invoice ID</th>
                      <th className="py-4.5 px-6">Date & Time</th>
                      <th className="py-4.5 px-6">Customer Profile</th>
                      <th className="py-4.5 px-6">Subtotal</th>
                      <th className="py-4.5 px-6">Member Discount</th>
                      <th className="py-4.5 px-6">GST Tax</th>
                      <th className="py-4.5 px-6">Total Charged</th>
                      <th className="py-4.5 px-6">Payment Method</th>
                      <th className="py-4.5 px-6 text-center">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.filter(inv => isCashier || (inv.customer && inv.customer.id === currentUser.user.id)).map(inv => {
                      const name = inv.customer ? `${inv.customer.name} (${inv.customer.type})` : 'Guest';
                      
                      return (
                        <tr key={inv.invoiceId} className="border-b border-slate-100 hover:bg-slate-50/30 text-slate-600 text-xs transition-all">
                          <td className="py-4.5 px-6 font-bold text-slate-700">{inv.invoiceId}</td>
                          <td className="py-4.5 px-6 text-slate-400">{inv.timestamp}</td>
                          <td className="py-4.5 px-6 font-semibold text-slate-805">{name}</td>
                          <td className="py-4.5 px-6">${inv.subtotal.toFixed(2)}</td>
                          <td className="py-4.5 px-6 text-emerald-600 font-bold">-${inv.discountAmount.toFixed(2)}</td>
                          <td className="py-4.5 px-6">${inv.taxAmount.toFixed(2)}</td>
                          <td className="py-4.5 px-6 font-extrabold text-slate-800">${inv.total.toFixed(2)}</td>
                          <td className="py-4.5 px-6 font-medium">{inv.paymentMethod}</td>
                          <td className="py-4.5 px-6 text-center">
                            <button 
                              onClick={() => {
                                setActiveReceipt(inv);
                                setModalReceiptOpen(true);
                              }}
                              className="py-1.5 px-3.5 border border-slate-205 hover:border-emerald-600 hover:bg-emerald-55/20 text-xs rounded-lg flex items-center gap-1.5 transition-all text-slate-600 hover:text-emerald-600 font-bold cursor-pointer mx-auto"
                            >
                              <Receipt className="w-4 h-4" /> View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab My Rewards (Customer portal only) */}
        {currentTab === 'rewards' && !isCashier && (
          <div className="px-12 py-10 flex flex-col gap-8 text-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between shadow-sm min-h-[260px]">
                <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
                  <img 
                    src={`https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.user.id.replace(/\s+/g, '')}`} 
                    className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-50 shadow-sm shrink-0" 
                    alt="user avatar" 
                  />
                  <div className="flex flex-col gap-1">
                    <h2 className="text-xl font-black text-slate-850 leading-none">{currentUser.user.name}</h2>
                    <span className={`uppercase text-[10px] font-black py-0.5 px-2.5 rounded border self-start mt-1 ${currentUser.user.type === 'VIP' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-emerald-100 text-emerald-700 border-emerald-200'}`}>
                      {currentUser.user.type} Member
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 bg-slate-50 border border-slate-100 p-5 rounded-2xl mt-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">Loyalty Point Balance</span>
                    <h2 className="text-3xl font-black text-emerald-600 mt-1">{currentUser.user.loyaltyPoints} points</h2>
                    <span className="text-[11px] text-slate-400 mt-0.5 font-medium">Earn 1 point per $10 spent</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">Current Discount Benefit</span>
                    <h2 className="text-3xl font-black text-emerald-600 mt-1">
                      {currentUser.user.type === 'VIP' ? (currentUser.user.loyaltyPoints > 200 ? '15% Off' : '10% Off') : (currentUser.user.loyaltyPoints > 100 ? '2% Off' : '0% Off')}
                    </h2>
                    <span className="text-[11px] text-slate-400 mt-0.5 font-medium">Applied automatically at checkout</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col gap-6 shadow-sm">
                <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                  <Crown className="w-5.5 h-5.5 text-emerald-600" />
                  <h3 className="text-base font-black text-slate-800">Loyalty Programs Directory</h3>
                </div>
                
                <div className="flex flex-col gap-4">
                  <div className="flex gap-4 p-4 border border-slate-100 bg-slate-50/50 rounded-xl">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                      <User className="w-6.5 h-6.5 text-emerald-600" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h4 className="text-sm font-bold text-slate-800">Regular Customer Tier</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mt-0.5 font-medium">
                        Free membership. Accrues loyalty points. Exceeding **100 points** triggers a permanent **2% automatic loyalty discount** on all catalog items.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4 p-4 border border-slate-100 bg-slate-50/50 rounded-xl">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                      <Crown className="w-6.5 h-6.5 text-amber-600" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h4 className="text-sm font-bold text-slate-805">VIP Customer Tier</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mt-0.5 font-medium">
                        Guarantees a flat **10% base discount** on all products. Boosts your discount to **15% off** (High-Tier status) when point balance exceeds **200 points**.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="bg-slate-900 text-slate-400 px-12 py-12 mt-auto border-t border-slate-800 shrink-0 select-none text-sm">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/10">
                  <ShoppingCart className="w-4.5 h-4.5" />
                </div>
                <span className="text-base font-black text-white tracking-tight">Apex <span className="text-emerald-500">Fresh</span></span>
              </div>
              <p className="text-xs text-slate-550 leading-relaxed max-w-sm mt-1">
                Your premium digital supermarket POS & loyalty portal. Experience real-time billing, clearance alerts, and dynamic discount calculations on standard and perishable products.
              </p>
            </div>
            
            <div className="flex flex-col gap-2">
              <strong className="text-xs text-slate-202 font-bold uppercase tracking-wider">Contact & Support</strong>
              <span className="text-xs flex items-center gap-2 mt-1"><Phone className="w-4 h-4 text-emerald-500" /> +1-555-0199</span>
              <span className="text-xs flex items-center gap-2"><Clock className="w-4 h-4 text-emerald-500" /> Mon - Sun / 8:00 AM - 10:00 PM</span>
            </div>

            <div className="flex flex-col gap-2">
              <strong className="text-xs text-slate-202 font-bold uppercase tracking-wider">Technology Stack</strong>
              <span className="text-xs flex items-center gap-2 mt-1"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Java 21 Object Oriented Backend</span>
              <span className="text-xs flex items-center gap-2"><Sparkles className="w-4 h-4 text-emerald-500" /> Vite React TypeScript / Tailwind CSS v4</span>
            </div>
          </div>
          <div className="max-w-6xl mx-auto border-t border-slate-800 pt-6 mt-8 flex justify-between items-center text-[11px] text-slate-600 font-semibold uppercase tracking-wider">
            <span>© 2026 ApexPOS Systems. All Rights Reserved.</span>
            <span>Version 2.0.0 (Production Build)</span>
          </div>
        </footer>
      </main>

      {/* Shopping Cart Drawer (Preview Drawer) */}
      {cartDrawerOpen && (
        <>
          <div 
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-45 animate-fade-in"
          ></div>
          
          <div className="fixed right-0 top-0 bottom-0 w-full max-w-[440px] bg-white border-l border-slate-200 z-50 shadow-2xl flex flex-col animate-slide-in-right">
            <div className="p-5 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5.5 h-5.5 text-emerald-600" />
                <h3 className="text-base font-black text-slate-850">Your Cart ({cartItemCount} Items)</h3>
              </div>
              <button 
                onClick={() => setCartDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-800 cursor-pointer transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-5 flex flex-col gap-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center h-full text-slate-500 gap-4 py-20">
                  <ShoppingCart className="w-14 h-14 text-slate-200" />
                  <div>
                    <strong className="text-sm text-slate-700 block font-bold">Your cart is empty</strong>
                    <span className="text-xs text-slate-400 mt-1 block font-medium">Add fresh items from catalog to start shopping</span>
                  </div>
                </div>
              ) : (
                cart.map(item => {
                  const prod = products.find(p => p.id === item.productId);
                  if (!prod) return null;
                  const imgUrl = getProductImage(prod.name, prod.category);
                  const brand = getProductBrand(prod.category);
                  
                  return (
                    <div key={item.productId} className="flex items-center gap-3.5 bg-slate-50 border border-slate-200/50 p-3.5 rounded-xl shadow-sm animate-in slide-in-from-right-3 duration-100">
                      <img src={imgUrl} className="w-14 h-14 rounded-lg object-cover border border-slate-200/60 shrink-0 bg-white" alt="product thumbnail" />
                      
                      <div className="flex-grow min-w-0 flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{brand}</span>
                        <strong className="text-sm text-slate-800 truncate block font-bold leading-normal mt-0.5">{prod.name}</strong>
                        <span className="text-xs text-slate-500 mt-0.5">${prod.price.toFixed(2)} / unit</span>
                      </div>

                      <div className="flex items-center gap-2 bg-white border border-slate-200 p-0.5 rounded-lg shrink-0 shadow-sm">
                        <button onClick={() => changeQuantity(item.productId, -1)} className="w-5.5 h-5.5 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="text-xs font-black min-w-[14px] text-center text-slate-700">{item.quantity}</span>
                        <button onClick={() => changeQuantity(item.productId, 1)} className="w-5.5 h-5.5 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pl-1">
                        <strong className="text-xs font-black text-slate-800 min-w-[50px] text-right">
                          ${(prod.price * item.quantity).toFixed(2)}
                        </strong>
                        <button onClick={() => removeFromCart(item.productId)} className="text-slate-450 hover:text-rose-500 cursor-pointer transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-200/80 p-5 bg-slate-50 shrink-0 flex flex-col gap-3 text-sm">
                <div className="flex flex-col gap-2.5 text-xs text-slate-650">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-bold text-slate-850">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Loyalty Discount</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST Tax (8%)</span>
                    <span className="font-bold text-slate-850">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 border-dashed pt-3 mt-1.5 text-sm font-extrabold text-slate-800">
                    <span>Total Amount</span>
                    <span className="text-lg font-black text-emerald-600">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setCartDrawerOpen(false);
                    setCurrentTab('checkout-summary');
                    setCheckoutError('');
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/10 mt-2 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all transform active:scale-[0.99]"
                >
                  Review Cart & Checkout <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* dialog/modal add product */}
      {modalProductOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-[480px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-sm">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-black text-slate-800">Add New Product Card</h3>
              <button onClick={() => setModalProductOpen(false)} className="text-slate-400 hover:text-slate-800 font-bold text-xl cursor-pointer">&times;</button>
            </div>
            <form onSubmit={handleAddProductSubmit} className="p-6 flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product SKU / ID</label>
                <input 
                  type="text" 
                  value={newProduct.id} 
                  onChange={(e) => setNewProduct({ ...newProduct, id: e.target.value })}
                  placeholder="e.g. P008" 
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                  required 
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product Title</label>
                <input 
                  type="text" 
                  value={newProduct.name} 
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g. Organic Strawberries Pack" 
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    value={newProduct.price} 
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="0.00" 
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                    required 
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Stock Qty</label>
                  <input 
                    type="number" 
                    min="0"
                    value={newProduct.stock} 
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    placeholder="0" 
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                    required 
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</label>
                <select 
                  value={newProduct.category} 
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all cursor-pointer text-slate-750"
                >
                  <option value="Fruits & Vegetables">Fruits & Vegetables</option>
                  <option value="Dairy & Eggs">Dairy & Eggs</option>
                  <option value="Rice, Atta & Grains">Rice, Atta & Grains</option>
                  <option value="Pulses & Dry Fruits">Pulses & Dry Fruits</option>
                  <option value="Snacks & Chocolates">Snacks & Chocolates</option>
                  <option value="Beverages, Tea & Coffee">Beverages, Tea & Coffee</option>
                  <option value="Spices, Oil & Condiments">Spices, Oil & Condiments</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Household & Personal Care">Household & Personal Care</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Stock Type</label>
                <div className="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <label className="flex items-center gap-2.5 text-xs text-slate-650 cursor-pointer">
                    <input 
                      type="radio" 
                      name="prod-type" 
                      value="Standard" 
                      checked={newProduct.type === 'Standard'}
                      onChange={() => setNewProduct({ ...newProduct, type: 'Standard' })}
                      className="accent-emerald-600" 
                    />
                    <span>Standard stock card</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-slate-650 cursor-pointer">
                    <input 
                      type="radio" 
                      name="prod-type" 
                      value="Perishable" 
                      checked={newProduct.type === 'Perishable'}
                      onChange={() => {
                        const d = new Date();
                        d.setDate(d.getDate() + 3);
                        setNewProduct({ ...newProduct, type: 'Perishable', expiryDate: d.toISOString().split('T')[0] });
                      }}
                      className="accent-emerald-600" 
                    />
                    <span>Perishable stock (clearance pricing)</span>
                  </label>
                </div>
              </div>

              {newProduct.type === 'Perishable' && (
                <div className="flex flex-col gap-1.5 animate-in slide-in-from-top-2 duration-150">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Expiration Date</label>
                  <input 
                    type="date" 
                    value={newProduct.expiryDate} 
                    onChange={(e) => setNewProduct({ ...newProduct, expiryDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all cursor-pointer text-slate-705"
                    required 
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 mt-4 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalProductOpen(false)} className="py-2 px-4 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all cursor-pointer text-slate-500">Cancel</button>
                <button type="submit" className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-600/10 transition-all cursor-pointer">Create Listing</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* dialog/modal add customer */}
      {modalCustomerOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-[440px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-sm">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-black text-slate-800">Register Customer Account</h3>
              <button onClick={() => setModalCustomerOpen(false)} className="text-slate-400 hover:text-slate-805 font-bold text-xl cursor-pointer">&times;</button>
            </div>
            <form onSubmit={handleAddCustomerSubmit} className="p-6 flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Customer Username / ID</label>
                <input 
                  type="text" 
                  value={newCustomer.id} 
                  onChange={(e) => setNewCustomer({ ...newCustomer, id: e.target.value })}
                  placeholder="e.g. C004" 
                  className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                  required 
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                <input 
                  type="text" 
                  value={newCustomer.name} 
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  placeholder="e.g. Sarah Connor" 
                  className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                  required 
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Initial Loyalty Points</label>
                <input 
                  type="number" 
                  value={newCustomer.loyaltyPoints} 
                  onChange={(e) => setNewCustomer({ ...newCustomer, loyaltyPoints: e.target.value })}
                  placeholder="0" 
                  className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-bold">Membership Tier Type</label>
                <div className="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <label className="flex items-center gap-2.5 text-xs text-slate-650 cursor-pointer">
                    <input 
                      type="radio" 
                      name="newcust-type" 
                      value="Regular" 
                      checked={newCustomer.type === 'Regular'}
                      onChange={() => setNewCustomer({ ...newCustomer, type: 'Regular' })}
                      className="accent-emerald-600" 
                    />
                    <span>Regular Member (loyalty benefits active)</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-slate-650 cursor-pointer">
                    <input 
                      type="radio" 
                      name="newcust-type" 
                      value="VIP" 
                      checked={newCustomer.type === 'VIP'}
                      onChange={() => setNewCustomer({ ...newCustomer, type: 'VIP' })}
                      className="accent-emerald-600" 
                    />
                    <span>VIP Member (flat discount benefits active)</span>
                  </label>
                </div>
              </div>

              {newCustomer.type === 'VIP' && (
                <div className="flex flex-col gap-1.5 animate-in slide-in-from-top-2 duration-150">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-bold">VIP Fixed Discount Rate (%)</label>
                  <input 
                    type="number" 
                    value={newCustomer.fixedDiscountRate} 
                    onChange={(e) => setNewCustomer({ ...newCustomer, fixedDiscountRate: e.target.value })}
                    placeholder="10" 
                    className="w-full bg-slate-55 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-lg py-2.5 px-3 text-sm outline-none transition-all text-slate-700"
                    required 
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 mt-4 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalCustomerOpen(false)} className="py-2 px-4 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all cursor-pointer text-slate-500">Cancel</button>
                <button type="submit" className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-600/10 transition-all cursor-pointer">Register Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* dialog/modal print receipt */}
      {modalReceiptOpen && activeReceipt && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-[440px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 bg-white text-black font-mono text-xs overflow-y-auto max-h-[460px] select-text" id="receipt-printable-area">
              <div className="text-center mb-4 leading-normal">
                <h2 className="text-base font-black tracking-tight">APEX FRESH STORE</h2>
                <p className="text-xs text-gray-650">123 Digital Avenue, Fresh Valley</p>
                <p className="text-xs text-gray-655">Tel: +1-555-0199</p>
                <div className="border-t border-dashed border-gray-400 my-2"></div>
                <h3 className="font-bold tracking-wider text-xs">OFFICIAL RECEIPT / INVOICE</h3>
                <div className="border-t border-dashed border-gray-400 my-2"></div>
              </div>

              <div className="flex flex-col gap-1 text-xs mb-3 leading-normal">
                <div><strong>Invoice ID:</strong> {activeReceipt.invoiceId}</div>
                <div><strong>Timestamp:</strong> {activeReceipt.timestamp}</div>
                <div><strong>Cashier ID:</strong> {isCashier ? currentUser.user.id : 'Self checkout'}</div>
                <div><strong>Customer:</strong> {activeReceipt.customer ? `${activeReceipt.customer.name} (${activeReceipt.customer.type})` : 'Guest'}</div>
              </div>
              <div className="border-t border-dashed border-gray-400 my-2"></div>

              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-dashed border-gray-450">
                    <th className="pb-1 font-bold">Item Description</th>
                    <th className="pb-1 font-bold text-center">Qty x Price</th>
                    <th className="pb-1 font-bold text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {activeReceipt.items.map((item, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-1">
                        {item.product.name}<br />
                        <small className="text-gray-500">[{item.product.category}]</small>
                      </td>
                      <td className="py-1 text-center">{item.quantity} x ${item.product.price.toFixed(2)}</td>
                      <td className="py-1 text-right">${item.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-dashed border-gray-400 my-2"></div>

              <div className="flex flex-col gap-1 text-xs leading-normal">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${activeReceipt.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Loyalty Discount:</span>
                  <span>-${activeReceipt.discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Tax (8%):</span>
                  <span>${activeReceipt.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm border-t border-dashed border-gray-400 pt-2 mt-1">
                  <span>GRAND TOTAL:</span>
                  <span>${activeReceipt.total.toFixed(2)}</span>
                </div>
                <div className="border-t border-dashed border-gray-400 my-2"></div>
                
                <div className="flex justify-between">
                  <span>Payment Method:</span>
                  <span>{activeReceipt.paymentMethod}</span>
                </div>
                {activeReceipt.customer && (
                  <div className="flex justify-between font-bold text-emerald-800 mt-1">
                    <span>New loyalty point balance:</span>
                    <span>{activeReceipt.customer.loyaltyPoints} points</span>
                  </div>
                )}
              </div>

              <div className="border-t border-dashed border-gray-400 my-3"></div>
              <div className="text-center text-[10px] leading-normal">
                <p>Thank you for shopping at Apex Fresh!</p>
                <p className="mt-1 font-bold">Please Visit Us Again</p>
                <div className="text-lg tracking-widest mt-2 select-none text-gray-700">
                  |||| | ||| |||| | ||| || |||
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-4 border-t border-slate-200 bg-slate-50 shrink-0">
              <button onClick={() => setModalReceiptOpen(false)} className="py-2 px-4 border border-slate-205 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all cursor-pointer text-slate-500">Close</button>
              <button onClick={handlePrint} className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-600/10 flex items-center gap-1.5 transition-all cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.type && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl border shadow-xl flex items-center gap-3 z-[100] transition-all animate-bounce ${toast.type === 'success' ? 'bg-white border-emerald-500/30 text-emerald-600' : toast.type === 'danger' ? 'bg-white border-rose-500/30 text-rose-500' : 'bg-white border-indigo-500/30 text-indigo-500'}`}>
          <CheckCircle className="w-5.5 h-5.5" />
          <span className="text-base font-semibold">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
