import React, { useState } from 'react';
import { MenuItem, Order, AnalyticsSummary } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit, 
  ToggleLeft, 
  ToggleRight, 
  DollarSign, 
  ShoppingBag, 
  CheckCircle, 
  X, 
  TrendingUp, 
  PieChart as PieIcon, 
  Check, 
  Truck, 
  Clock, 
  Bell, 
  Database, 
  Users,
  Search,
  Sparkles
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar 
} from 'recharts';

interface AdminPanelProps {
  menuItems: MenuItem[];
  orders: Order[];
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  onUpdatePrice: (id: string, newPrice: number) => Promise<void>;
  onToggleAvailability: (id: string, current: boolean) => Promise<void>;
  onDeleteMenuItem: (id: string) => Promise<void>;
  onUpdateOrderStatus: (id: string, status: Order['status'], driver?: string, eta?: string) => Promise<void>;
  onSimulatePushNotification: (orderId: string, title: string, message: string) => Promise<void>;
  onClose: () => void;
  deliveryFee: number;
  onUpdateDeliveryFee: (newFee: number) => Promise<void>;
}

export default function AdminPanel({
  menuItems,
  orders,
  onAddMenuItem,
  onUpdatePrice,
  onToggleAvailability,
  onDeleteMenuItem,
  onUpdateOrderStatus,
  onSimulatePushNotification,
  onClose,
  deliveryFee,
  onUpdateDeliveryFee,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'menu' | 'orders'>('analytics');
  
  // Internal Delivery Fee Control State
  const [tempFee, setTempFee] = useState(deliveryFee.toString());
  const [feeIsSaving, setFeeIsSaving] = useState(false);

  React.useEffect(() => {
    setTempFee(deliveryFee.toString());
  }, [deliveryFee]);

  // Add item form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Services');
  const [newItemImage, setNewItemImage] = useState('');
  const [loadingAdd, setLoadingAdd] = useState(false);

  // Status updates state mappings
  const [drivers, setDrivers] = useState<Record<string, string>>({});
  const [etas, setEtas] = useState<Record<string, string>>({});

  // Filters
  const [menuSearch, setMenuSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Form submit add items
  const handleAddNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAdd(true);
    try {
      if (!newItemName.trim() || !newItemPrice.trim()) throw new Error('Specify name and pricing');
      
      const priceVal = parseFloat(newItemPrice);
      if (isNaN(priceVal) || priceVal <= 0) throw new Error('Price must be positive format');

      // Use a beautiful Unsplash placeholder based on category
      let derivedImage = newItemImage.trim();
      if (!derivedImage) {
        if (newItemCategory === 'Pizza') {
          derivedImage = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop';
        } else if (newItemCategory === 'Bubble Tea') {
          derivedImage = 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=500&auto=format&fit=crop';
        } else if (newItemCategory === 'Chicken Rice') {
          derivedImage = 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500&auto=format&fit=crop';
        } else if (newItemCategory === 'Offers') {
          derivedImage = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop';
        } else if (newItemCategory === 'Services') {
          derivedImage = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop';
        } else {
          // General service/item placeholder
          derivedImage = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop';
        }
      }

      await onAddMenuItem({
        name: newItemName.trim(),
        description: newItemDesc.trim() || 'No custom description provided yet. Freshly made on order!',
        price: priceVal,
        category: newItemCategory,
        image: derivedImage,
        available: true,
        rating: 4.5 + Math.random() * 0.5,
        prepTime: '20'
      });

      // Reset form variables
      setNewItemName('');
      setNewItemDesc('');
      setNewItemPrice('');
      setNewItemImage('');
      alert('Dish successfully added inside real-time collection!');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Product creation failure.');
    } finally {
      setLoadingAdd(false);
    }
  };

  const handleUpdatePriceLocal = async (id: string, str: string) => {
    const val = parseFloat(str);
    if (!isNaN(val) && val > 0) {
      await onUpdatePrice(id, val);
    }
  };

  // Compile calculations for real-time analytics dashboards
  const deliveredOrders = orders.filter(o => o.status === 'Delivered');
  const cancelledOrders = orders.filter(o => o.status === 'Cancelled');
  const revenue = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrdersCount = orders.length;
  const avgOrderVal = deliveredOrders.length > 0 ? Math.round(revenue / deliveredOrders.length) : 0;

  // Compile Recharts categorical charts analytics counts
  const analyticsByCategoriesMap: Record<string, { name: string; sales: number; count: number }> = {};
  menuItems.forEach(mi => {
    if (!analyticsByCategoriesMap[mi.category]) {
      analyticsByCategoriesMap[mi.category] = { name: mi.category, sales: 0, count: 0 };
    }
  });

  orders.forEach(ord => {
    if (ord.status === 'Delivered') {
      ord.items.forEach(it => {
        const cat = menuItems.find(m => m.name === it.name)?.category || 'Other / General';
        if (!analyticsByCategoriesMap[cat]) {
          analyticsByCategoriesMap[cat] = { name: cat, sales: 0, count: 0 };
        }
        analyticsByCategoriesMap[cat].sales += it.price * it.quantity;
        analyticsByCategoriesMap[cat].count += it.quantity;
      });
    }
  });

  const chartCategoryData = Object.values(analyticsByCategoriesMap);

  // Time Series mockup data based on last orders
  const lastDaysStats = [
    { day: 'Mon', revenue: Math.sin(1) * revenue * 0.2 + revenue * 0.4 },
    { day: 'Tue', revenue: Math.sin(2) * revenue * 0.3 + revenue * 0.5 },
    { day: 'Wed', revenue: Math.sin(3) * revenue * 0.15 + revenue * 0.6 },
    { day: 'Thu', revenue: Math.sin(4) * revenue * 0.25 + revenue * 0.55 },
    { day: 'Fri', revenue: Math.sin(5) * revenue * 0.3 + revenue * 0.7 },
    { day: 'Sat', revenue: Math.sin(6) * revenue * 0.4 + revenue * 0.85 },
    { day: 'Today', revenue: revenue },
  ].map(d => ({ ...d, revenue: Math.round(Math.abs(d.revenue)) }));

  // Filter lists
  const filteredMenuItems = menuItems.filter(mi => 
    mi.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
    mi.category.toLowerCase().includes(menuSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(o => 
    o.userName.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.status.toLowerCase().includes(orderSearch.toLowerCase())
  );

  return (
    <div className="bg-[#0A0A0A] min-h-screen text-left text-gray-200 font-sans">
      
      {/* Dynamic Subheader Console controller */}
      <div className="bg-[#121212] border-b border-gray-850 py-5 shadow-md sticky top-16 sm:top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/10 border border-orange-500/25 text-orange-400 rounded-xl flex items-center justify-center font-black text-lg">
              📊
            </div>
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Management panel</p>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">dadu24#7 Admin Suite</h1>
            </div>
          </div>

          {/* Tab Actions */}
          <div className="flex flex-wrap items-center gap-1.5 bg-black/60 p-1.5 rounded-xl border border-gray-850">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === 'analytics' ? 'bg-orange-500 text-black shadow-md font-black' : 'text-gray-400 hover:bg-gray-800/40 hover:text-white'
              }`}
            >
              Realtime Analytics
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === 'menu' ? 'bg-orange-500 text-black shadow-md font-black' : 'text-gray-400 hover:bg-gray-800/40 hover:text-white'
              }`}
            >
              Add/Manage Menu
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-1.5 sm:px-4 sm:py-2 font-bold text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'orders' ? 'bg-orange-500 text-black shadow-md font-black' : 'text-gray-400 hover:bg-gray-800/40 hover:text-white'
              }`}
            >
              Live Order Stages
              {orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length > 0 && (
                <span className="bg-amber-400 text-slate-950 text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-black animate-pulse">
                  {orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length}
                </span>
              )}
            </button>
            <button 
              onClick={onClose}
              className="px-4 py-2 font-bold text-xs text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all"
            >
              Exit Console
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* =============== THE TABS MODULE PANELS =============== */}

        {/* 1. REALTIME ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Header description with Live Delivery Charge setting */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#121212]/40 p-5 border border-gray-850 rounded-2xl">
              <div className="text-left">
                <h3 className="text-base font-extrabold text-white">Business Live Statistics</h3>
                <p className="text-xs text-gray-500">Live indicators compiled from your active Firebase Firestore collection.</p>
              </div>
              <div className="flex items-center gap-3 bg-[#18181D] p-2.5 rounded-xl border border-gray-850 self-stretch sm:self-auto">
                <div className="text-left">
                  <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Live Delivery Charge</p>
                  <p className="text-xs font-extrabold text-orange-400">Rs. {deliveryFee}</p>
                </div>
                <div className="h-8 w-px bg-gray-850" />
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={tempFee}
                    onChange={(e) => setTempFee(e.target.value)}
                    className="w-16 bg-black border border-gray-800 rounded px-2 py-1 text-xs text-center font-bold text-gray-100 focus:outline-none focus:border-orange-500"
                    placeholder="Fee"
                    min="0"
                  />
                  <button
                    onClick={async () => {
                      const val = parseInt(tempFee);
                      if (!isNaN(val) && val >= 0) {
                        setFeeIsSaving(true);
                        try {
                          await onUpdateDeliveryFee(val);
                        } finally {
                          setFeeIsSaving(false);
                        }
                      }
                    }}
                    disabled={feeIsSaving}
                    className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-850 text-black font-black text-[10px] uppercase px-2.5 py-1.5 rounded transition-all cursor-pointer"
                  >
                    {feeIsSaving ? '...' : 'Update'}
                  </button>
                </div>
              </div>
            </div>

            {/* Micro grid indicators */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              
              <div className="p-4 sm:p-5 bg-[#121212] border border-gray-850 rounded-2xl shadow-xl text-left relative overflow-hidden">
                <div className="absolute right-4 top-4 text-orange-400 bg-orange-500/10 p-1.5 rounded-lg border border-orange-500/20 select-none">
                  <DollarSign size={18} />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">Gross Sales Revenue</p>
                <h4 className="text-xl sm:text-2xl font-black text-white mt-2.5">Rs. {revenue}</h4>
                <p className="text-[10px] text-orange-400 font-bold mt-1.5 flex items-center gap-1">
                  <TrendingUp size={10} />
                  +12.4% vs last week
                </p>
              </div>

              <div className="p-4 sm:p-5 bg-[#121212] border border-gray-850 rounded-2xl shadow-xl text-left relative overflow-hidden">
                <div className="absolute right-4 top-4 text-orange-400 bg-orange-500/10 p-1.5 rounded-lg border border-orange-500/20 select-none">
                  <ShoppingBag size={18} />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">Total Order Volume</p>
                <h4 className="text-xl sm:text-2xl font-black text-white mt-2.5">{totalOrdersCount} orders</h4>
                <p className="text-[10px] text-gray-400 font-medium mt-1.5">
                  Delivered: <strong className="text-green-400">{deliveredOrders.length}</strong> | Canceled: <strong className="text-red-400">{cancelledOrders.length}</strong>
                </p>
              </div>

              <div className="p-4 sm:p-5 bg-[#121212] border border-gray-850 rounded-2xl shadow-xl text-left relative overflow-hidden">
                <div className="absolute right-4 top-4 text-orange-400 bg-orange-500/10 p-1.5 rounded-lg border border-orange-500/20 select-none">
                  <CheckCircle size={18} />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">Completed Ratio</p>
                <h4 className="text-xl sm:text-2xl font-black text-white mt-2.5">
                  {totalOrdersCount > 0 ? Math.round((deliveredOrders.length / totalOrdersCount) * 100) : 0}%
                </h4>
                <p className="text-[10px] text-gray-400 font-medium mt-1.5">Satisfied customer fulfillment</p>
              </div>

              <div className="p-4 sm:p-5 bg-[#121212] border border-gray-850 rounded-2xl shadow-xl text-left relative overflow-hidden">
                <div className="absolute right-4 top-4 text-orange-400 bg-orange-500/10 p-1.5 rounded-lg border border-orange-500/20 select-none">
                  <Users size={18} />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">Average Tickets</p>
                <h4 className="text-xl sm:text-2xl font-black text-white mt-2.5">Rs. {avgOrderVal}</h4>
                <p className="text-[10px] text-gray-400 font-medium mt-1.5">Spent per successful delivery</p>
              </div>

            </div>

            {/* Graphs row with recharts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
              
              {/* Daily sales timeline linechart */}
              <div className="bg-[#121212] border border-gray-850 rounded-3xl p-5 shadow-xl text-left">
                <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-850 text-left">
                  <div>
                    <h4 className="font-extrabold text-white text-sm sm:text-base">Revenue Pipeline Tracking</h4>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">Estimated gross intake timeline scale (Simulated and historical)</p>
                  </div>
                  <span className="text-[10px] font-black bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-1 rounded-full uppercase">Today</span>
                </div>
                
                <div className="h-64 sm:h-72 w-full text-xs font-semibold">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lastDaysStats}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1c1c1f" />
                      <XAxis dataKey="day" stroke="#52525b" />
                      <YAxis stroke="#52525b" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                        labelStyle={{ color: '#ffffff' }}
                        itemStyle={{ color: '#f97316' }}
                        formatter={(value) => [`Rs. ${value}`, 'Revenue']} 
                      />
                      <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={3} dot={{ fill: '#f97316', r: 5 }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Categorical Sales Barchart */}
              <div className="bg-[#121212] border border-gray-855 rounded-3xl p-5 shadow-xl text-left">
                <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-850 text-left">
                  <div>
                    <h4 className="font-extrabold text-white text-sm sm:text-base">Categorical Popularity Volume</h4>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">Quantity counts ordered and corresponding sales metric</p>
                  </div>
                  <span className="text-[10px] font-black bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-1 rounded-full uppercase">Realtime</span>
                </div>

                <div className="h-64 sm:h-72 w-full text-xs font-semibold">
                  {chartCategoryData.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      Await deliveries to compile categories graph details
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartCategoryData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1c1c1f" />
                        <XAxis dataKey="name" stroke="#52525b" />
                        <YAxis stroke="#52525b" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                          labelStyle={{ color: '#ffffff' }}
                          formatter={(value, name) => [value, name === 'sales' ? 'Revenue (Rs.)' : 'Count (qty)']} 
                        />
                        <Bar dataKey="sales" fill="#f97316" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="count" fill="#27272a" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. MANAGE MENU ITEMS TAB */}
        {activeTab === 'menu' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* Split layout: Left form to add dish, Right interactive directory */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Side: Create/Add product form */}
              <div className="bg-[#121212] border border-gray-850 rounded-3xl p-5 shadow-xl text-left h-fit lg:sticky lg:top-48 z-10">
                <h4 className="font-extrabold text-orange-400 text-sm uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Plus size={16} />
                  Add Culinary Item
                </h4>
                <p className="text-xs text-gray-500 mb-5">Instantly introduce a new food item, drink, or service package inside live catalog.</p>

                <form onSubmit={handleAddNewItem} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Item Title Name</label>
                    <input 
                      id="admin_dish_name"
                      type="text"
                      placeholder="e.g. Pepperoni Extreme Pizza"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      className="w-full text-xs p-2.5 border border-gray-800 rounded-xl bg-[#18181D] text-gray-100 focus:outline-none focus:border-orange-500 font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Pricing (Rs. PK)</label>
                    <input 
                      id="admin_dish_price"
                      type="number"
                      placeholder="e.g. 849"
                      value={newItemPrice}
                      onChange={(e) => setNewItemPrice(e.target.value)}
                      className="w-full text-xs p-2.5 border border-gray-800 rounded-xl bg-[#18181D] text-gray-100 focus:outline-none focus:border-orange-500 font-medium font-bold"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Select Category</label>
                      <select
                        id="admin_dish_category"
                        value={newItemCategory}
                        onChange={(e) => setNewItemCategory(e.target.value)}
                        className="w-full text-xs p-2.5 border border-gray-800 rounded-xl bg-[#18181D] font-bold text-gray-300 focus:outline-none focus:border-orange-500"
                      >
                        <option value="Services">Home Services</option>
                        <option value="Bubble Tea">Bubble Tea</option>
                        <option value="Pizza">Pizza</option>
                        <option value="Chicken Rice">Chicken Rice</option>
                        <option value="Offers">Offers</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Est PrepTime (mins)</label>
                      <input 
                        id="admin_dish_preptime"
                        type="text"
                        placeholder="e.g. 20"
                        className="w-full text-xs p-2.5 border border-gray-800 rounded-xl bg-[#18181D] text-gray-100 focus:outline-none focus:border-orange-500 font-medium"
                        defaultValue="20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Description</label>
                    <textarea 
                      id="admin_dish_desc"
                      rows={2}
                      placeholder="Fresh ingredients, baked dynamically..."
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      className="w-full text-xs p-2.5 border border-gray-800 rounded-xl bg-[#18181D] text-gray-100 focus:outline-none focus:border-orange-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Custom Image URL (Optional)</label>
                    <input 
                      id="admin_dish_image"
                      type="url"
                      placeholder="Paste Unsplash link..."
                      value={newItemImage}
                      onChange={(e) => setNewItemImage(e.target.value)}
                      className="w-full text-xs p-2.5 border border-gray-800 rounded-xl bg-[#18181D] text-gray-100 focus:outline-none focus:border-orange-500 font-medium"
                    />
                    <span className="text-[9px] text-gray-500 mt-1 block">Leaving blank auto-assigns illustrated food references.</span>
                  </div>

                  <button
                    id="admin_dish_submit"
                    type="submit"
                    disabled={loadingAdd}
                    className="w-full bg-orange-500 text-black py-2.5 rounded-xl text-xs font-black hover:bg-orange-600 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/10"
                  >
                    {loadingAdd ? 'Adding Dish...' : (
                      <>
                        <Plus size={14} />
                        Save Dish to Database
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Right Side: Manage items with search toggles and inline price edits */}
              <div className="lg:col-span-2 space-y-4 text-left">
                <div className="bg-[#121212] border border-gray-850 rounded-3xl p-5 shadow-xl">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                    <div>
                      <h4 className="font-black text-white text-sm sm:text-base">Active Base Directory Catalog ({menuItems.length})</h4>
                      <p className="text-[10px] sm:text-xs text-gray-550 mt-0.5">Toggle live availability (on/off) or update menu item listing details instantly.</p>
                    </div>

                    {/* Filter bar */}
                    <div className="relative w-full sm:max-w-xs shrink-0 text-xs">
                      <div className="absolute inset-y-0 left-2.5 flex items-center text-gray-500">
                        <Search size={14} />
                      </div>
                      <input 
                        type="text"
                        placeholder="Filter list..."
                        value={menuSearch}
                        onChange={(e) => setMenuSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-[#18181D] border border-gray-800 text-xs text-gray-250 rounded-lg focus:outline-none focus:border-orange-500 font-medium"
                      />
                    </div>
                  </div>

                  {/* Table listings */}
                  {filteredMenuItems.length === 0 ? (
                    <div className="p-12 text-center text-gray-550">
                      No dishes matched filter term "{menuSearch}"
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left text-gray-300 min-w-[500px]">
                        <thead>
                          <tr className="bg-[#18181B] border-b border-gray-850 font-extrabold uppercase text-gray-400">
                            <th className="p-3">Dish / Detail</th>
                            <th className="p-3">Category</th>
                            <th className="p-3 w-28">Price (Rs.)</th>
                            <th className="p-3 text-center">Availability (on/off)</th>
                            <th className="p-3 text-center">remove</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-850 font-medium">
                          {filteredMenuItems.map((mi) => (
                            <tr key={mi.id} className="hover:bg-gray-800/10">
                              <td className="p-3 flex items-center gap-3">
                                <img 
                                  src={mi.image} 
                                  alt={mi.name} 
                                  className="w-10 h-10 object-cover rounded-lg shrink-0 border border-gray-800" 
                                  referrerPolicy="no-referrer"
                                />
                                <div className="max-w-xs">
                                  <p className="font-extrabold text-white truncate">{mi.name}</p>
                                  <p className="text-[10px] text-gray-500 truncate max-w-[180px]">{mi.description}</p>
                                </div>
                              </td>

                              <td className="p-3">
                                <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-md font-bold text-[10px] uppercase">
                                  {mi.category}
                                </span>
                              </td>

                              <td className="p-3">
                                <div className="flex items-center gap-1 bg-transparent">
                                  <span className="text-gray-500">Rs.</span>
                                  <input 
                                    type="number"
                                    defaultValue={mi.price}
                                    onBlur={(e) => handleUpdatePriceLocal(mi.id, e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleUpdatePriceLocal(mi.id, (e.target as HTMLInputElement).value);
                                        (e.target as HTMLInputElement).blur();
                                      }
                                    }}
                                    className="w-16 p-1 bg-[#18181D] border border-gray-800 rounded-md focus:outline-none focus:border-orange-500 font-bold text-white text-center"
                                  />
                                </div>
                              </td>

                              {/* On/Off Switch click toggles availability */}
                              <td className="p-3 text-center">
                                <button
                                  id={`toggle_avail_${mi.id}`}
                                  type="button"
                                  onClick={() => onToggleAvailability(mi.id, mi.available)}
                                  className="mx-auto block text-gray-400 focus:outline-none cursor-pointer"
                                  title={mi.available ? "Toggle Off" : "Toggle On"}
                                >
                                  {mi.available ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-black bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 rounded-full">
                                      <Check size={10} />
                                      Available
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-black bg-red-950/20 text-red-400 border border-red-900/30 rounded-full">
                                      ✕ Sold Out
                                    </span>
                                  )}
                                </button>
                              </td>

                              <td className="p-3 text-center">
                                <button
                                  id={`delete_dish_${mi.id}`}
                                  onClick={() => {
                                    if (confirm(`Remove item "${mi.name}" permanently from directory?`)) {
                                      onDeleteMenuItem(mi.id);
                                    }
                                  }}
                                  className="text-gray-500 hover:text-red-400 p-1 rounded-md transition-colors cursor-pointer"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>
        )}

        {/* 3. LIVE ORDER STAGES TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left">
              <div>
                <h3 className="text-base font-extrabold text-white">Direct Customer Orders Pipeline</h3>
                <p className="text-xs text-gray-500">Live order stages, rider routing, and in-app instant notification pushes simulator.</p>
              </div>

              {/* Order search bar */}
              <div className="relative w-full sm:max-w-xs shrink-0 text-xs text-left">
                <div className="absolute inset-y-0 left-2.5 flex items-center text-gray-500">
                  <Search size={14} />
                </div>
                <input 
                  type="text"
                  placeholder="Filter name or status..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[#18181D] border border-gray-800 text-xs text-gray-250 rounded-lg focus:outline-none focus:border-orange-500 font-medium"
                />
              </div>
            </div>

            {/* Orders listing */}
            {filteredOrders.length === 0 ? (
              <div className="bg-[#121212] border border-gray-850 rounded-2xl p-16 text-center text-gray-550 max-w-sm mx-auto">
                <span className="text-4xl">📦</span>
                <p className="text-xs font-bold mt-2">Zero matching client orders found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredOrders.map((ord) => {
                  const selectDriverValue = drivers[ord.id] || ord.driverName || '';
                  const selectEtaValue = etas[ord.id] || ord.estimatedDeliveryTime || '22 mins';

                  return (
                    <div 
                      key={ord.id}
                      id={`admin_order_card_${ord.id}`}
                      className={`bg-[#121212] border text-left rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden ${
                        ord.status === 'Pending' ? 'border-amber-500/20' :
                        ord.status === 'Delivered' ? 'border-gray-850 opacity-80' : 'border-orange-500/20'
                      }`}
                    >
                      {/* Live flashing element */}
                      {ord.status !== 'Delivered' && ord.status !== 'Cancelled' && (
                        <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500 animate-pulse" />
                      )}

                      {/* Info lines row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-850 pb-4 mb-4">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-mono text-gray-500">Order Ref: {ord.id.substring(0, 10)}</span>
                            <span className="text-[10px] text-gray-500">•</span>
                            <span className="text-[10px] font-bold text-gray-450 uppercase">
                              {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full border ${
                              ord.status === 'Pending' ? 'bg-amber-950/20 text-amber-400 border-amber-900/30' :
                              ord.status === 'Delivered' ? 'bg-green-950/20 text-green-400 border-green-900/30' :
                              ord.status === 'Cancelled' ? 'bg-red-950/20 text-red-400 border-red-900/30' : 'bg-orange-500/15 text-orange-400 border-orange-500/20'
                            }`}>
                              Status: {ord.status}
                            </span>
                          </div>
                          
                          <h4 className="font-extrabold text-sm sm:text-base text-white mt-1.5">
                            Buyer: {ord.userName}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1">
                            📍 {ord.userAddress} ({ord.userPhone})
                          </p>
                        </div>

                        {/* Order Pricing Summary */}
                        <div className="text-left sm:text-right">
                          <p className="text-[9px] text-gray-550 font-bold uppercase tracking-widest leading-none">COD Amount due</p>
                          <p className="text-base sm:text-lg font-black text-orange-400 mt-1.5">Rs. {ord.totalAmount}</p>
                          <p className="text-[10px] text-gray-500 font-medium">100% Cash on Delivery</p>
                        </div>
                      </div>

                      {/* Items details block */}
                      <div className="p-3.5 bg-black/20 border border-gray-850 rounded-2xl mb-5 space-y-1 text-xs">
                        <p className="font-extrabold text-orange-400 uppercase text-[10px] tracking-wider mb-2">Dishes ordered</p>
                        {ord.items.map((it, i) => (
                          <div key={i} className="flex justify-between font-bold text-gray-300">
                            <span>{it.quantity}x {it.name}</span>
                            <span className="text-gray-400">Rs. {it.price * it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Logistics action block: Assign status, assignee rider name, estimation timer */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end text-xs pt-4 border-t border-gray-850">
                        
                        {/* Status stage picker */}
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Update Order State</label>
                          <select
                            id={`status_select_${ord.id}`}
                            value={ord.status}
                            onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as Order['status'], selectDriverValue, selectEtaValue)}
                            className="w-full text-xs p-2 bg-[#18181D] border border-gray-800 rounded-lg font-bold text-gray-300 focus:outline-none focus:border-orange-500"
                          >
                            <option value="Pending">Pending (Unconfirmed)</option>
                            <option value="Accepted">Accepted (Confirmed)</option>
                            <option value="Preparing">Preparing (Kitchen Chef)</option>
                            <option value="Out for Delivery">Out for Delivery (Rider)</option>
                            <option value="Delivered">Delivered (Completed)</option>
                            <option value="Cancelled">Cancelled (Rejected)</option>
                          </select>
                        </div>

                        {/* Driver assigner & ETA update */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Rider Crew</label>
                            <input 
                              type="text"
                              value={selectDriverValue}
                              placeholder="e.g. Asif Ali"
                              onChange={(e) => setDrivers(prev => ({ ...prev, [ord.id]: e.target.value }))}
                              className="w-full text-xs p-2 border border-gray-800 rounded-lg bg-[#18181D] text-gray-100 placeholder-gray-600 focus:border-orange-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">ETA Time</label>
                            <input 
                              type="text"
                              value={selectEtaValue}
                              placeholder="e.g. 15 mins"
                              onChange={(e) => setEtas(prev => ({ ...prev, [ord.id]: e.target.value }))}
                              className="w-full text-xs p-2 border border-gray-800 rounded-lg bg-[#18181D] text-gray-100 placeholder-gray-600 focus:border-orange-500"
                            />
                          </div>
                        </div>

                        {/* Notification Push Simulators */}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button
                            onClick={() => onUpdateOrderStatus(ord.id, ord.status, selectDriverValue, selectEtaValue)}
                            className="flex-1 bg-white text-black font-black py-2 px-3 rounded-lg hover:bg-gray-200 transition-all cursor-pointer text-center text-[11px]"
                          >
                            Save Logistics
                          </button>
                          
                          <button
                            onClick={() => onSimulatePushNotification(
                              ord.id,
                              'dadu24#7 Order Updates!',
                              `Hey ${ord.userName}! Your hot meal has been shifted to ${ord.status} status.`
                            )}
                            className="bg-orange-500/10 text-orange-400 hover:bg-orange-550 hover:text-black font-black py-2 px-3 rounded-lg border border-orange-500/25 transition-colors cursor-pointer text-center text-[11px] flex items-center justify-center gap-1"
                            title="Push simulated update notification to buyer"
                          >
                            <Bell size={12} />
                            Push Notice
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
