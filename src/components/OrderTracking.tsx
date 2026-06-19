import React from 'react';
import { Order } from '../types';
import { 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  Truck, 
  CheckCircle, 
  ChefHat, 
  Clock3, 
  ClipboardCheck, 
  AlertCircle,
  ShoppingBag,
  Sparkles
} from 'lucide-react';

interface OrderTrackingProps {
  orders: Order[];
  onClose: () => void;
}

export default function OrderTracking({ orders, onClose }: OrderTrackingProps) {
  
  // Helper to map statuses to a number index for tracking steps
  const getStatusStepIndex = (status: Order['status']) => {
    switch (status) {
      case 'Pending': return 0;
      case 'Accepted': return 1;
      case 'Preparing': return 2;
      case 'Out for Delivery': return 3;
      case 'Delivered': return 4;
      case 'Cancelled': return -1;
      default: return 0;
    }
  };

  const steps = [
    { label: 'Placed', icon: ClipboardCheck, desc: 'Awaiting response' },
    { label: 'Accepted', icon: CheckCircle, desc: 'Kitchen confirmed' },
    { label: 'Preparing', icon: ChefHat, desc: 'Chef cooking fresh' },
    { label: 'Rider Out', icon: Truck, desc: 'Rider is on the way' },
    { label: 'Delivered', icon: Sparkles, desc: 'Enjoy your warm food!' },
  ];

  const activeOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled');
  const pastOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled');

  return (
    <div className="py-8 bg-transparent min-h-[600px] text-left">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Profile headers */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <span className="text-orange-400 font-extrabold uppercase text-[10px] tracking-widest leading-none">Your account</span>
            <h2 className="text-2xl font-black text-white tracking-tight mt-0.5">Order History & Live Progress</h2>
            <p className="text-xs text-gray-400">Manage, review, and track your live orders with cash on delivery</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#121212] hover:bg-[#18181B] border border-gray-800 rounded-xl font-bold text-xs text-gray-300 hover:text-white shadow-sm transition-colors cursor-pointer focus:outline-none"
          >
            ← Back to Store
          </button>
        </div>

        {/* 1. Live/Active Orders tracking cards */}
        {activeOrders.length > 0 ? (
          <div className="space-y-6 mb-10">
            <h3 className="text-xs font-black uppercase tracking-widest text-orange-400 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              Active Realtime Tracking ({activeOrders.length})
            </h3>            {activeOrders.map((order) => {
              const currentStep = getStatusStepIndex(order.status);
              const isServiceOrder = order.items.some(it => it.category === 'Services');
              
              const orderSteps = isServiceOrder ? [
                { label: 'Booked', icon: ClipboardCheck, desc: 'Booking received' },
                { label: 'Confirmed', icon: CheckCircle, desc: 'Slot confirmed' },
                { label: 'Assigned', icon: User, desc: 'Technician preparing' },
                { label: 'On Way', icon: Truck, desc: 'Technician on the way' },
                { label: 'Completed', icon: Sparkles, desc: 'Job completed!' },
              ] : [
                { label: 'Placed', icon: ClipboardCheck, desc: 'Awaiting response' },
                { label: 'Accepted', icon: CheckCircle, desc: 'Kitchen confirmed' },
                { label: 'Preparing', icon: ChefHat, desc: 'Chef cooking fresh' },
                { label: 'Rider Out', icon: Truck, desc: 'Rider is on the way' },
                { label: 'Delivered', icon: Sparkles, desc: 'Enjoy your warm food!' },
              ];
              
              return (
                <div 
                  key={order.id} 
                  id={`live_order_panel_${order.id}`}
                  className="bg-[#121212] border border-gray-850 rounded-3xl p-5 sm:p-6 shadow-xl overflow-hidden relative"
                >
                  {/* Glowing header line */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500 shadow-sm" />

                  {/* Top info metadata row */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-850 pb-4 mb-5">
                    <div>
                      <span className="text-[10px] uppercase font-mono text-gray-500">Order ID: {order.id.substring(0, 8)}...</span>
                      <h4 className="font-extrabold text-white text-sm sm:text-base mt-0.5">
                        Recipient: {order.userName}
                      </h4>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-bold uppercase text-gray-500 leading-none">
                        {isServiceOrder ? 'Visiting Fee' : 'COD Amount'}
                      </p>
                      <p className="text-base sm:text-lg font-black text-orange-400 mt-1">Rs. {order.totalAmount}</p>
                    </div>
                  </div>

                  {/* Interactive tracking timeline graphic */}
                  <div className="grid grid-cols-5 gap-1 mb-6 relative py-4 z-10">
                    {/* Connective timeline line inside */}
                    <div className="absolute left-0 right-0 top-[2.2rem] h-1 bg-gray-800 -z-1" />
                    <div 
                      className="absolute left-0 top-[2.2rem] h-1 bg-orange-500 transition-all duration-500 -z-1" 
                      style={{ width: `${(currentStep / 4) * 100}%` }}
                    />

                    {orderSteps.map((st, i) => {
                      const StepIcon = st.icon;
                      const isComplete = i <= currentStep;
                      const isCurrent = i === currentStep;

                      return (
                        <div key={st.label} className="flex flex-col items-center relative text-center">
                          <div 
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all ${
                              isComplete 
                                ? 'bg-orange-500 text-black shadow-md font-black' 
                                : 'bg-[#18181D] border border-gray-800 text-gray-600'
                            } ${isCurrent ? 'ring-4 ring-orange-500/20 scale-110' : ''}`}
                          >
                            <StepIcon size={16} />
                          </div>
                          <p className={`text-[10px] font-extrabold mt-2.5 ${isComplete ? 'text-orange-450' : 'text-gray-500'}`}>
                            {st.label}
                          </p>
                          <p className="text-[8px] text-gray-505 hidden sm:block mt-0.5 leading-none">
                            {st.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Row detailing products, estimated times, driver */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#18181B] rounded-2xl p-4 border border-gray-850 text-xs">
                    {/* Left details grid */}
                    <div className="space-y-2 border-r border-[#121212]/30 pr-2">
                      <p className="font-extrabold uppercase text-[10px] text-gray-550 tracking-wider">
                        {isServiceOrder ? 'Requested Services' : 'Kitchen Basket Items'}
                      </p>
                      <div className="space-y-1">
                        {order.items.map((it, idx) => (
                           <div key={idx} className="flex justify-between font-bold text-gray-300">
                             <span>{it.quantity}x {it.name}</span>
                             <span className="text-gray-400">Rs. {it.price * it.quantity}</span>
                           </div>
                        ))}
                      </div>
                      <div className="pt-1.5 font-bold text-gray-500 flex justify-between">
                        <span>{isServiceOrder ? 'Service Visit Dispatch' : 'Delivery Fee'}</span>
                        <span>{isServiceOrder ? 'Rs. 0 (FREE)' : 'Rs. 49'}</span>
                      </div>
                    </div>

                    {/* Right details grid */}
                    <div className="space-y-2 pl-0 md:pl-2">
                      <p className="font-extrabold uppercase text-[10px] text-gray-550 tracking-wider">
                        {isServiceOrder ? 'Technician Logistics Summary' : 'Rider Logistics Summary'}
                      </p>
                      
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 font-medium text-gray-400">
                          <MapPin size={12} className="text-orange-400" />
                          <span className="truncate">{order.userAddress}</span>
                        </div>
                        <div className="flex items-center gap-2 font-medium text-gray-400">
                          <Phone size={12} className="text-orange-400" />
                          <span>{order.userPhone}</span>
                        </div>
                        <div className="flex items-center gap-2 font-medium text-gray-400">
                          <Truck size={12} className="text-orange-400" />
                          <span className="font-bold text-gray-200">
                            {isServiceOrder ? 'Technician: ' : 'Rider: '}
                            {order.driverName || (isServiceOrder ? 'Assigning Professional...' : 'Assigning Local Crew...')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-medium text-gray-400">
                          <Clock3 size={12} className="text-orange-400" />
                          <span className="font-bold text-orange-400 animate-pulse">
                            {isServiceOrder ? 'Arrival: within 1 hour' : `Arrival: ${order.estimatedDeliveryTime || '22 mins'}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#121212]/40 p-8 rounded-2xl border border-gray-850/50 text-center mb-8">
            <span className="text-3xl">🛵</span>
            <h4 className="font-bold text-gray-300 text-sm mt-3">No active orders right now</h4>
            <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">Ready for a satisfying bite? Order fresh from our menu items.</p>
          </div>
        )}

        {/* 2. Past Orders Logs Section */}
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4 text-left">
          Closed & Past Transactions Logs ({pastOrders.length})
        </h3>
        {pastOrders.length === 0 ? (
          <div className="p-8 border border-dashed border-gray-850 rounded-2xl text-center text-gray-500 text-xs">
            Your historic transaction list with dadu24#7 is empty. Keep ordering to increase milestones!
          </div>
        ) : (
          <div className="space-y-3.5">
            {pastOrders.map((order) => {
              const dateObj = new Date(order.createdAt);
              const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
              const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div 
                  key={order.id}
                  id={`past_order_row_${order.id}`}
                  className="bg-[#121212] border border-gray-855 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-[#18181B]/50 transition-colors"
                >
                  <div className="space-y-1 text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono text-gray-500">ID: {order.id.slice(0, 8)}</span>
                      <span className="text-xs text-gray-600">•</span>
                      <span className="text-xs text-gray-400 font-medium">{formattedDate} ({formattedTime})</span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${
                        order.status === 'Delivered' 
                          ? 'bg-green-950/20 text-green-400 border-green-900/30' 
                          : 'bg-red-950/20 text-red-400 border-red-900/30'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-250 font-semibold pt-0.5">
                      {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>
                    <div className="text-xs text-gray-500 font-medium truncate max-w-lg">
                      Delivered Address: {order.userAddress}
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-[10px] text-gray-500 font-bold uppercase leading-none">Delivered amount</p>
                    <p className="text-sm font-black text-gray-200 mt-1.5">Rs. {order.totalAmount}</p>
                    <p className="text-[9px] text-orange-400 font-black mt-1 uppercase tracking-wider">★ Rated 5.0 Star</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
