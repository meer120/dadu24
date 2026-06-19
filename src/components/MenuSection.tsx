import React, { useState } from 'react';
import { MenuItem, OrderItem } from '../types';
import { Star, Clock, Plus, Minus, Check, HelpCircle, Heart, Share2, Eye, X } from 'lucide-react';

interface MenuSectionProps {
  menuItems: MenuItem[];
  cartItems: OrderItem[];
  onAddToCart: (item: MenuItem) => void;
  onRemoveFromCart: (menuItemId: string) => void;
  selectedCategory: string;
  searchTerm: string;
}

export default function MenuSection({
  menuItems,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  selectedCategory,
  searchTerm,
}: MenuSectionProps) {
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

  // Filter items based on active category and search input
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Helper to fetch item current quantity in cart
  const getItemQuantity = (id: string) => {
    const found = cartItems.find((ci) => ci.menuItemId === id);
    return found ? found.quantity : 0;
  };

  return (
    <div className="py-8 bg-transparent min-h-[500px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dynamic Header Titles */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-b border-gray-800 pb-4 mb-8 text-left gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 uppercase">
              {selectedCategory === 'all' ? 'All Kitchen Delicacies' : `${selectedCategory} Specials`}
              <span className="text-xs bg-orange-500/10 text-orange-450 border border-orange-500/20 px-2 py-0.5 rounded-full font-bold ml-1">
                {filteredItems.length} items
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Fresh ingredients, prepared dynamically, and delivered warm to your home in Dadu.
            </p>
          </div>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className="p-16 border border-dashed border-gray-800 rounded-3xl text-center max-w-md mx-auto my-8 bg-[#121212]">
            <span className="text-5xl">🔍</span>
            <h3 className="font-bold text-gray-200 text-sm mt-4">We couldn't find matches</h3>
            <p className="text-xs text-gray-500 mt-1">Try entering another keyword or switching categories.</p>
          </div>
        )}

        {/* Dynamic Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
          {filteredItems.map((item) => {
            const quantity = getItemQuantity(item.id);
            const isAvailable = item.available;

            return (
              <div
                key={item.id}
                id={`menu_item_card_${item.id}`}
                className={`group flex flex-col justify-between bg-[#121212] border rounded-2xl overflow-hidden transition-all duration-300 relative ${
                  isAvailable 
                    ? 'border-gray-850 hover:shadow-xl hover:shadow-orange-500/[0.02] hover:-translate-y-1 hover:border-gray-700' 
                    : 'border-gray-850 opacity-65 bg-gray-900/10'
                }`}
              >
                {/* Product Image Panel */}
                <div className="relative aspect-video w-full bg-gray-900 overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(item)}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Rating Badge */}
                  <div className="absolute top-3 left-3 bg-black/80 border border-gray-800 px-2 py-1 rounded-lg text-[10px] font-black tracking-tight text-yellow-400 flex items-center gap-1 shadow-xs">
                    <Star size={11} className="fill-yellow-400" />
                    <span>{item.rating.toFixed(1)}</span>
                  </div>

                  {/* Category Pill tag */}
                  <div className="absolute bottom-3 left-3 bg-orange-500 text-black px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider shadow-sm">
                    {item.category}
                  </div>

                  {/* Availability Overlays */}
                  {!isAvailable && (
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center">
                      <span className="bg-red-600 text-white font-black text-xs px-3.5 py-1.5 rounded-xl uppercase tracking-widest shadow-lg animate-pulse">
                        Sold Out
                      </span>
                    </div>
                  )}
                </div>

                {/* Info block */}
                <div className="p-4 flex-1 flex flex-col justify-between text-left space-y-3">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-gray-100 text-sm sm:text-base hover:text-orange-400 transition-colors leading-tight cursor-pointer" onClick={() => setSelectedProduct(item)}>
                        {item.name}
                      </h3>
                      {item.category === 'Services' ? (
                        <span className="flex items-center gap-1 text-[10px] text-orange-400 whitespace-nowrap bg-orange-950/20 border border-orange-900/30 px-1.5 py-0.5 rounded-md font-bold">
                          🛠️ Diagnostic
                        </span>
                      ) : item.prepTime ? (
                        <span className="flex items-center gap-1 text-[10px] text-gray-400 whitespace-nowrap bg-black/40 border border-gray-800 px-1.5 py-0.5 rounded-md font-medium">
                          <Clock size={10} />
                          {item.prepTime} mins
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2 min-h-[ strain ]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                    <div className="text-left">
                      <p className="text-[10px] text-orange-400 font-bold uppercase tracking-wider leading-none">
                        {item.category === 'Services' ? 'Visiting Fee' : 'Price'}
                      </p>
                      <p className="text-sm font-black text-white mt-0.5">Rs. {item.price}</p>
                      {item.category === 'Services' && (
                        <span className="text-[9px] text-gray-500 block leading-tight mt-0.5">Extra repairs decided on-site</span>
                      )}
                    </div>

                    {/* Interactive Add to Cart Controls */}
                    {isAvailable && (
                      <div className="flex items-center gap-2">
                        {quantity > 0 ? (
                          <div className="flex items-center bg-orange-500 text-black rounded-lg p-0.5 shadow-sm">
                            <button
                              id={`minus_qty_${item.id}`}
                              onClick={() => onRemoveFromCart(item.id)}
                              className="p-1 hover:bg-orange-600 rounded-l-md transition-colors text-black"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="px-2.5 font-black text-xs">{quantity}</span>
                            <button
                              id={`plus_qty_${item.id}`}
                              onClick={() => onAddToCart(item)}
                              className="p-1 hover:bg-orange-600 rounded-r-md transition-colors text-black"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            id={`add_to_cart_btn_${item.id}`}
                            onClick={() => onAddToCart(item)}
                            className="bg-orange-500/10 hover:bg-orange-500 text-orange-455 hover:text-black p-2 sm:px-3 sm:py-1.5 rounded-lg font-bold text-xs flex items-center gap-1 transition-all border border-orange-500/20 cursor-pointer"
                          >
                            <Plus size={14} />
                            <span className="hidden sm:inline">Add</span>
                          </button>
                        )}
                        <button 
                          onClick={() => setSelectedProduct(item)}
                          className="p-1.5 bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg border border-gray-800 transition-all cursor-pointer"
                          title="Quick View"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* Item Detail View Modal popover */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#121212] border border-gray-800 rounded-2xl overflow-hidden max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200 text-left">
            <div className="relative aspect-video w-full">
              <img 
                src={selectedProduct.image} 
                alt={selectedProduct.name} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-black/70 hover:bg-black text-gray-200 hover:text-white hover:scale-105 p-1.5 rounded-full transition-all cursor-pointer"
              >
                <X size={16} /> {/* Standard X / clean dismiss */}
              </button>
              <div className="absolute bottom-4 left-4 bg-orange-500 text-black px-3 py-1 font-black text-xs uppercase tracking-widest rounded-lg">
                {selectedProduct.category}
              </div>
            </div>

            <div className="p-6">
              <div className="flex justify-between items-start gap-4 mb-2">
                <h3 className="font-extrabold text-white text-xl sm:text-2xl">{selectedProduct.name}</h3>
                <span className="text-xl font-black text-orange-400 whitespace-nowrap">Rs. {selectedProduct.price}</span>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-gray-400 mb-4">
                <span className="flex items-center gap-1 text-yellow-500">
                  <Star size={14} className="fill-yellow-500" />
                  {selectedProduct.rating.toFixed(1)} / 5.0 Rating
                </span>
                {selectedProduct.category === 'Services' ? (
                  <>
                    <span>•</span>
                    <span className="text-orange-400 font-bold">🛠️ Vetted Technician</span>
                    <span>•</span>
                    <span className="text-blue-400">🏠 Home Service diagnostic</span>
                  </>
                ) : (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      Est: {selectedProduct.prepTime} min
                    </span>
                    <span>•</span>
                    <span className="text-green-400">Fresh and Hot</span>
                  </>
                )}
              </div>

              {selectedProduct.category === 'Services' && (
                <div className="mb-4 p-3.5 bg-orange-500/[0.04] border border-orange-500/20 rounded-xl text-left text-xs text-orange-300 leading-relaxed font-semibold">
                  ⚠️ <span className="font-bold underline">Umar/Visiting Note:</span> Yeh khali visit aur checkup/diagnostic ke charges hain (Rs. {selectedProduct.price}). Baki kaam aur material ka mukammal bill mechanic/technician mouqay par hi diagnose karne ke baad bata dega!
                </div>
              )}

              <p className="text-sm text-gray-300 leading-relaxed mb-6">
                {selectedProduct.description}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                    {selectedProduct.category === 'Services' ? 'Visiting Diagnostics Fee' : 'Pricing Structure'}
                  </p>
                  <p className="text-lg font-black text-orange-400">Rs. {selectedProduct.price}</p>
                </div>
                
                {selectedProduct.available ? (
                  <button
                    onClick={() => {
                      onAddToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="bg-orange-500 text-black font-black text-sm px-6 py-2.5 rounded-xl hover:bg-orange-600 transition-all cursor-pointer shadow-lg shadow-orange-500/10 flex items-center gap-1.5"
                  >
                    <Plus size={16} />
                    Add To Cart Drawer
                  </button>
                ) : (
                  <span className="bg-red-950/40 text-red-400 px-4 py-2 text-xs font-black uppercase rounded-lg border border-red-900/30">
                    Currently Unavailable
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
