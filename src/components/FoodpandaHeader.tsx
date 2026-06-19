import React, { useState } from 'react';
import { UserProfile, AppNotification } from '../types';
import { 
  Search, 
  MapPin, 
  ShoppingBag, 
  User, 
  Bell, 
  ChevronDown, 
  LogOut, 
  Database, 
  Tag, 
  Clock, 
  CheckCircle, 
  Trash2,
  X,
  Sparkles
} from 'lucide-react';

interface FoodpandaHeaderProps {
  userProfile: UserProfile | null;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  cartCount: number;
  onCartClick: () => void;
  onAuthClick: () => void;
  onLogout: () => void;
  onNavigateToAdmin: () => void;
  onNavigateToUserOrders: () => void;
  isAdminView: boolean;
  onExitAdminView: () => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onClearNotifications: () => void;
}

export default function FoodpandaHeader({
  userProfile,
  searchTerm,
  onSearchChange,
  cartCount,
  onCartClick,
  onAuthClick,
  onLogout,
  onNavigateToAdmin,
  onNavigateToUserOrders,
  isAdminView,
  onExitAdminView,
  notifications,
  onMarkNotificationRead,
  onClearNotifications,
}: FoodpandaHeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-[#121212]/95 backdrop-blur-md border-b border-gray-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3 shrink-0">
            <button 
              id="header_logo_btn"
              onClick={() => {
                onExitAdminView();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 focus:outline-none cursor-pointer group"
            >
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-black text-black italic text-base shadow-lg shadow-orange-500/10 transform group-hover:scale-105 transition-all">
                D24
              </div>
              <span className="font-sans font-black text-xl sm:text-2xl tracking-tighter text-white">
                dadu24<span className="text-orange-500 italic">#7</span>
              </span>
            </button>
            
            {isAdminView && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-orange-400 bg-orange-500/10 rounded-full border border-orange-500/20 uppercase tracking-wider animate-pulse">
                <Database size={12} />
                Admin Panel Mode
              </span>
            )}
          </div>

          {/* Quick Location Badge (Elegant Style) */}
          {!isAdminView && (
            <div className="hidden md:flex items-center gap-2 max-w-xs text-sm cursor-pointer hover:bg-gray-800/40 p-2 rounded-xl transition-all">
              <div className="p-1.5 bg-orange-500/10 text-orange-400 rounded-full">
                <MapPin size={16} />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider leading-none">Delivering to</p>
                <p className="text-gray-200 font-semibold truncate text-xs sm:text-sm mt-0.5">
                  {userProfile?.address ? userProfile.address : 'Dadu, Sindh, Pakistan'}
                </p>
              </div>
              <ChevronDown size={14} className="text-gray-500 shrink-0" />
            </div>
          )}

          {/* Core Searching Bar (Elegant Style) */}
          {!isAdminView && (
            <div className="flex-1 max-w-md relative hidden sm:block">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-500">
                <Search size={16} />
              </div>
              <input
                id="search_bar"
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for hot pizzas, bubble teas, or burgers..."
                className="w-full pl-9 pr-4 py-2 sm:py-2.5 bg-[#1C1C1D] border border-gray-850 rounded-xl text-xs sm:text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:bg-[#2C2C2E] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-medium"
              />
            </div>
          )}

          {/* Right Sided Navigation Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto text-gray-300">
            {/* Show search expand item for mobile */}
            {!isAdminView && (
              <div className="sm:hidden text-gray-400 hover:text-white p-2 rounded-full hover:bg-gray-800/40 cursor-pointer">
                <Search size={18} onClick={() => {
                  const s = prompt('Search food menu item name:');
                  if (s !== null) onSearchChange(s);
                }} />
              </div>
            )}

            {/* WhatsApp Support Badge */}
            <a
              href="https://wa.me/9232770071"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-green-600/30 bg-green-950/20 text-green-400 hover:bg-green-600/20 hover:text-green-300 text-[11px] font-extrabold transition-all cursor-pointer mr-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              WhatsApp Help: 032770071
            </a>

            {/* Notification Bell (Real-time in-app pushes notifications list) */}
            <div className="relative">
              <button
                id="hdr_notification_bell"
                onClick={() => {
                  setShowNotificationDropdown(!showNotificationDropdown);
                  setShowUserDropdown(false);
                }}
                className="relative p-2 rounded-full hover:bg-gray-800/40 text-gray-300 hover:text-orange-500 transition-colors focus:outline-none cursor-pointer"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-black ring-2 ring-[#121212] animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown (Elegant Dark Style) */}
              {showNotificationDropdown && (
                <div 
                  id="notifications_dropdown"
                  className="absolute right-0 mt-3 w-80 max-w-xs sm:w-96 bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200"
                >
                  <div className="p-3 bg-orange-500 text-black flex justify-between items-center">
                    <div className="flex items-center gap-1.5 font-black text-sm">
                      <Sparkles size={16} />
                      <span>Notifications Log</span>
                    </div>
                    {notifications.length > 0 && (
                      <button 
                        onClick={onClearNotifications}
                        className="text-black/80 hover:text-black hover:underline text-[10px] font-bold cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-800 custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">
                        <Bell className="mx-auto text-gray-700 mb-2" size={32} />
                        <p className="text-xs font-bold">No updates yet</p>
                        <p className="text-[10px] text-gray-500 mt-1">Place an order to receive status logs!</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          onClick={() => onMarkNotificationRead(notif.id)}
                          className={`p-3.5 hover:bg-gray-800/30 transition-colors text-left cursor-pointer relative ${!notif.read ? 'bg-orange-500/[0.03]' : ''}`}
                        >
                          {!notif.read && (
                            <div className="absolute right-3.5 top-3.5 w-2 h-2 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
                          )}
                          <p className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                            <CheckCircle size={12} className="text-orange-500" />
                            {notif.title}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">{notif.body}</p>
                          <p className="text-[9px] text-gray-500 mt-1.5 font-mono">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button (Always Visible unless in Admin mode) */}
            {!isAdminView && (
              <button
                id="header_cart_trigger"
                onClick={onCartClick}
                className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 rounded-full bg-orange-500 text-black text-xs sm:text-sm font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/10 cursor-pointer focus:outline-none"
              >
                <ShoppingBag size={16} />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="bg-black text-orange-500 text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-black leading-none shrink-0 scale-95">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Elegant User Interface Profile / Control System */}
            {userProfile ? (
              <div className="relative">
                <button
                  id="hdr_user_menu_btn"
                  onClick={() => {
                    setShowUserDropdown(!showUserDropdown);
                    setShowNotificationDropdown(false);
                  }}
                  className="flex items-center gap-1 hover:bg-gray-800/40 p-1 rounded-full transition-all focus:outline-none cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20 flex items-center justify-center font-black text-sm uppercase">
                    {userProfile.name.charAt(0)}
                  </div>
                  <ChevronDown size={14} className="text-gray-500" />
                </button>

                {showUserDropdown && (
                  <div 
                    id="user_menu_dropdown"
                    className="absolute right-0 mt-3 w-52 bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl z-50 py-1.5 text-left text-sm font-medium text-gray-300 animate-in fade-in slide-in-from-top-3 duration-200"
                  >
                    <div className="px-4 py-2 border-b border-gray-800">
                      <p className="font-bold text-[10px] text-gray-500 uppercase tracking-widest">Signed in as</p>
                      <p className="font-bold text-gray-200 truncate text-sm mt-0.5">{userProfile.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono truncate">{userProfile.email}</p>
                    </div>

                    {userProfile.role === 'admin' ? (
                      <>
                        <button
                          id="navigate_to_admin"
                          onClick={() => {
                            onNavigateToAdmin();
                            setShowUserDropdown(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-orange-400 hover:bg-orange-500/10 flex items-center gap-2 cursor-pointer transition-colors"
                        >
                          <Database size={14} />
                          Admin Console
                        </button>
                        
                        {isAdminView && (
                          <button
                            id="navigate_to_shop"
                            onClick={() => {
                              onExitAdminView();
                              setShowUserDropdown(false);
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-gray-300 hover:bg-gray-800 flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <ShoppingBag size={14} />
                            Exit Admin Mode
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        id="navigate_to_orders"
                        onClick={() => {
                          onNavigateToUserOrders();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-gray-300 hover:bg-gray-800 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <ShoppingBag size={14} />
                        My Orders Count
                      </button>
                    )}

                    <button
                      id="logout_action"
                      onClick={() => {
                        onLogout();
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-2 border-t border-gray-800 cursor-pointer transition-colors"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="login_action"
                onClick={onAuthClick}
                className="px-4 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold rounded-full border border-gray-800 text-gray-300 hover:bg-gray-800 hover:text-white transition-all shadow-xs cursor-pointer focus:outline-none"
              >
                Sign In
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
