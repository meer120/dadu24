import React, { useState, useEffect } from 'react';
import { MenuItem, OrderItem, UserProfile } from '../types';
import { 
  X, 
  ShoppingBag, 
  MapPin, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  User, 
  Phone, 
  Edit3, 
  ShieldCheck, 
  Sparkles,
  Award
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: OrderItem[];
  onAddToCart: (item: MenuItem) => void;
  onRemoveFromCart: (menuItemId: string) => void;
  onClearCart: () => void;
  userProfile: UserProfile | null;
  onUpdateAddress: (newAddress: string) => Promise<void>;
  onSubmitOrder: (orderDetails: { name: string; phone: string; address: string }) => Promise<void>;
  onAuthTrigger: () => void;
  userOrdersCount: number;
  deliveryFee: number;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onClearCart,
  userProfile,
  onUpdateAddress,
  onSubmitOrder,
  onAuthTrigger,
  userOrdersCount,
  deliveryFee: deliveryFeeFromProps,
}: CartDrawerProps) {
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-initialize text fields from state
  useEffect(() => {
    if (userProfile) {
      setUserName(userProfile.name || '');
      setUserPhone(userProfile.phone || '');
      setUserAddress(userProfile.address || '');
    }
  }, [userProfile]);

  if (!isOpen) return null;

  // Calculators
  const hasServiceItem = cartItems.some(it => it.category === 'Services');
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 0 ? (hasServiceItem ? 0 : deliveryFeeFromProps) : 0;
  const totalAmount = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (!userName.trim()) throw new Error('Please input delivery recipient name');
      if (!userPhone.trim()) throw new Error('Please input contact phone number');
      if (!userAddress.trim()) throw new Error('Please input precise delivery address');

      // Call central order submit sequence
      await onSubmitOrder({
        name: userName.trim(),
        phone: userPhone.trim(),
        address: userAddress.trim()
      });
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error scheduling order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAddressChange = async () => {
    if (!userAddress.trim()) return;
    try {
      await onUpdateAddress(userAddress.trim());
      setIsEditingAddress(false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to update address.');
    }
  };

  return (
    <div id="cart_drawer_backdrop" className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-xs">
      {/* Tap outside to close */}
      <div 
        onClick={onClose}
        className="absolute inset-0 cursor-pointer"
      />

      <div 
        id="cart_drawer_content"
        className="relative w-full max-w-md h-full bg-[#121212] border-l border-gray-800 flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-right duration-350"
      >
        {/* Header Block */}
        <div className="p-4 sm:p-6 border-b border-gray-850 flex items-center justify-between bg-[#121212] shrink-0">
          <div className="flex items-center gap-2 text-left">
            <div className="p-2 bg-orange-500/10 text-orange-400 rounded-full border border-orange-500/20">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-lg">Your Cart Checkout</h3>
              <p className="text-[10px] text-orange-400 font-extrabold uppercase tracking-widest mt-0.5">
                {hasServiceItem ? '🛠️ Home Service Diagnostics Booking' : 'dadu24#7 Fast Delivery'}
              </p>
            </div>
          </div>
          <button 
            id="close_cart_drawer"
            onClick={onClose}
            className="p-1.5 hover:bg-gray-800/40 text-gray-500 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Center Form Panel */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar bg-transparent">
          
          {/* User History Tracker & Milestones */}
          {userProfile && (
            <div className="p-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl text-black text-left flex items-center gap-3 shadow-lg shadow-orange-500/5">
              <div className="p-2 bg-black/10 rounded-lg">
                <Award size={20} className="text-black fill-black" />
              </div>
              <div>
                <p className="text-[10px] text-black/70 font-black uppercase tracking-wider">Loyalty Tracker</p>
                <h4 className="font-black text-sm">You placed {userOrdersCount} {userOrdersCount === 1 ? 'order' : 'orders'} previously!</h4>
                <p className="text-[10px] text-black/80 font-medium">Thank you for being our valued customer.</p>
              </div>
            </div>
          )}

          {/* Cart items list section */}
          {cartItems.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <span className="text-6xl">🥡</span>
              <h4 className="font-bold text-gray-100 text-sm">Your basket is currently empty</h4>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">Go ahead and add delicious food or refreshments from our menu grid!</p>
              <button
                onClick={onClose}
                className="mt-2 text-xs font-bold text-orange-400 hover:text-orange-300 hover:underline cursor-pointer"
              >
                Browse Tasty Items &rarr;
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-widest text-left">
                {hasServiceItem ? 'Selected Service Bookings' : 'Selected Food Items'}
              </h4>
              <div className="divide-y divide-gray-850 border border-gray-850 rounded-xl overflow-hidden bg-[#18181B]">
                {cartItems.map((item) => (
                  <div key={item.menuItemId} className="p-3.5 flex items-center justify-between gap-4 text-left hover:bg-gray-800/10">
                    <div className="flex-1">
                      <h5 className="font-bold text-gray-200 text-sm">{item.name}</h5>
                      <p className="text-xs text-orange-400 font-black mt-0.5">Rs. {item.price}</p>
                    </div>
                    
                    {/* Quantity selectors */}
                    <div className="flex items-center gap-2.5 bg-black/40 rounded-lg p-1 shrink-0 border border-gray-850">
                      <button
                        onClick={() => onRemoveFromCart(item.menuItemId)}
                        className="p-1 hover:bg-gray-800 text-gray-400 hover:text-white rounded-md transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="font-bold text-xs text-gray-200 min-w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => onAddToCart({ id: item.menuItemId, name: item.name, price: item.price } as MenuItem)}
                        className="p-1 hover:bg-gray-800 text-gray-400 hover:text-white rounded-md transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <p className="font-black text-gray-100 text-xs text-right w-14 sm:w-16">
                      Rs. {item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>
              <button 
                onClick={onClearCart}
                className="text-gray-500 hover:text-red-400 text-[10px] font-bold flex items-center gap-1 ml-auto cursor-pointer transition-colors"
              >
                <Trash2 size={12} />
                Empty My Cart
              </button>

              {hasServiceItem && (
                <div className="p-3.5 bg-blue-950/20 text-blue-400 text-[11px] rounded-xl border border-blue-900/30 leading-relaxed font-semibold">
                  ℹ️ <strong>Ba-Hisaab Note:</strong> Yeh ₹{subtotal} sirf visiting charges/checkup fee hai (technician ke ghar aane ke). Baki jo khrcha ya repair cost aegi wo technician check karne ke baad apko on-spot bataega!
                </div>
              )}
            </div>
          )}

          {/* Secure User Address & Details Information Section */}
          {cartItems.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-gray-850">
              <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-widest text-left">
                {hasServiceItem ? 'Customer & Visit Location Details' : 'Delivery Recipient Info'}
              </h4>

              {errorMsg && (
                <div className="p-3 bg-red-950/40 text-red-400 text-xs rounded-xl border border-red-900/30 font-medium text-left">
                  {errorMsg}
                </div>
              )}

              {!userProfile ? (
                // Guest / Unauthenticated flow -> prompts authentication
                <div className="p-5 bg-orange-500/[0.02] border border-gray-850 rounded-2xl text-center space-y-3">
                  <span className="text-2xl">🔒</span>
                  <h4 className="font-bold text-gray-200 text-xs">Secure Log In Required</h4>
                  <p className="text-[11px] text-gray-400 leading-relaxed">Sign in using Firebase to handle authentication, order tracking, and reuse address profile details automatically.</p>
                  <button
                    id="cart_auth_trigger"
                    onClick={onAuthTrigger}
                    className="w-full bg-orange-500 text-black py-2.5 rounded-xl text-xs font-black hover:bg-orange-600 transition-all cursor-pointer shadow-lg shadow-orange-500/10"
                  >
                    Quick Sign In / Register
                  </button>
                </div>
              ) : (
                // Authenticated Flow
                <form onSubmit={handleCheckout} className="space-y-3.5 text-left">
                  {/* Name section */}
                  {userProfile.name ? (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 bg-[#18181B] rounded-xl border border-gray-850">
                      <User size={14} className="text-orange-400" />
                      <div className="text-xs">
                        <p className="text-[9px] text-gray-500 font-bold uppercase pb-0.5">Recipient Name</p>
                        <p className="font-bold text-gray-200">{userName || userProfile.name}</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Your Full Name</label>
                      <input 
                        id="checkout_name_input"
                        type="text"
                        placeholder="e.g. Meerali Khan"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full p-2.5 bg-[#1C1C1D] border border-gray-800 text-gray-205 rounded-xl text-xs focus:outline-none focus:border-orange-500"
                        required
                      />
                    </div>
                  )}

                  {/* Phone Section */}
                  {userProfile.phone ? (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 bg-[#18181B] rounded-xl border border-gray-850">
                      <Phone size={14} className="text-orange-400" />
                      <div className="text-xs">
                        <p className="text-[9px] text-gray-500 font-bold uppercase pb-0.5">Phone Number</p>
                        <p className="font-bold text-gray-200">{userPhone || userProfile.phone}</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Phone Number</label>
                      <input 
                        id="checkout_phone_input"
                        type="tel"
                        placeholder="e.g. +92 300 1234567"
                        value={userPhone}
                        onChange={(e) => setUserPhone(e.target.value)}
                        className="w-full p-2.5 bg-[#1C1C1D] border border-gray-800 text-gray-205 rounded-xl text-xs focus:outline-none focus:border-orange-500"
                        required
                      />
                    </div>
                  )}

                  {/* Address Section with requested custom "change address" link right above the address */}
                  <div className="relative">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-bold text-gray-500 uppercase">
                        {hasServiceItem ? 'Visit / Service Location Address' : 'Delivery Location Address'}
                      </label>
                      
                      {/* SPECIFIC CRITERIA: "change address" written above */}
                      <button
                        type="button"
                        onClick={() => setIsEditingAddress(!isEditingAddress)}
                        className="text-[11px] font-bold text-orange-400 hover:text-orange-355 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 size={11} />
                        change address
                      </button>
                    </div>

                    {isEditingAddress ? (
                      <div className="space-y-2 p-3 border border-orange-500/20 bg-orange-500/[0.02] rounded-xl">
                        <textarea
                          id="checkout_address_textarea"
                          rows={2}
                          value={userAddress}
                          onChange={(e) => setUserAddress(e.target.value)}
                          placeholder="Room/Flat no, building, street, land-mark, Dadu"
                          className="w-full p-2 text-xs border border-gray-800 rounded-lg focus:outline-none bg-[#1C1C1D] text-gray-100 font-medium focus:border-orange-500"
                          required
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setIsEditingAddress(false)}
                            className="px-2.5 py-1 text-[10px] font-bold text-gray-500 hover:text-gray-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveAddressChange}
                            className="px-3.5 py-1.5 bg-orange-500 text-black text-[10px] font-black rounded-md hover:bg-orange-600"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2.5 px-3 py-3 bg-orange-500/[0.03] rounded-xl border border-orange-500/10">
                        <MapPin size={16} className="text-orange-400 mt-0.5 shrink-0" />
                        <p className="text-xs text-gray-300 font-medium leading-relaxed">
                          {userAddress ? userAddress : 'Please add your address using the edit button above.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Checkout summary submit */}
                  {userAddress && !isEditingAddress && (
                    <button
                      id="submit_checkout_order"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-6 bg-orange-500 text-black py-3.5 px-4 rounded-xl text-xs sm:text-sm font-black hover:bg-orange-600 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-orange-500/10 hover:scale-[1.01]"
                    >
                      {isSubmitting ? (
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          {hasServiceItem ? `Book Service (Pay on Visit) • Rs. ${totalAmount}` : `Place Cash on Delivery Order • Rs. ${totalAmount}`}
                        </>
                      )}
                    </button>
                  )}
                </form>
              )}

            </div>
          )}

        </div>

        {/* Pricing Subtotal sticky Footer */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-6 border-t border-gray-850 bg-[#161617] shrink-0 text-left space-y-3">
            <div className="space-y-1.5 text-xs text-gray-400">
              <div className="flex justify-between font-medium">
                <span>{hasServiceItem ? 'Technician Visiting Charge' : 'Subtotal Items'}</span>
                <span className="text-gray-250">Rs. {subtotal}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>{hasServiceItem ? 'Standard Delivery & Dispatch Fee' : 'Delivery Charge (Cash on Delivery)'}</span>
                <span className="text-gray-250">{hasServiceItem ? 'Rs. 0 (FREE)' : `Rs. ${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between text-gray-200 font-black text-sm sm:text-base pt-2.5 border-t border-gray-850">
                <span>{hasServiceItem ? 'Total Estimate (Visit Only)' : 'Estimated Total Out'}</span>
                <span className="text-orange-400 font-black">Rs. {totalAmount}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-[10px] text-gray-500 font-medium">
              <Sparkles size={11} className="text-orange-500 shrink-0" />
              <span>{hasServiceItem ? 'Kaam ki mukammal keemat technician check karne ke baad spot pe mutayan krega.' : 'Cash on delivery has standard insurance. No prior cards needed.'}</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
