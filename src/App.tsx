import React, { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { MenuItem, Order, OrderItem, UserProfile, AppNotification } from './types';

// Component Imports
import FoodpandaHeader from './components/FoodpandaHeader';
import FoodpandaHero from './components/FoodpandaHero';
import MenuSection from './components/MenuSection';
import CartDrawer from './components/CartDrawer';
import OrderTracking from './components/OrderTracking';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';

// Icons for toast notification
import { Bell, Sparkles, Check, Trash2, ShieldAlert, X } from 'lucide-react';

const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 'seed-fajita-pizza',
    name: 'Fajita Sensation Pizza',
    description: 'Juicy local chicken fajita chunks, sliced bell peppers, sweet onions, and black olives over deep mozzarella layers.',
    price: 899,
    category: 'Pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.9,
    prepTime: '20'
  },
  {
    id: 'seed-taro-tea',
    name: 'Creamy Taro Bubble Tea',
    description: 'Sweet pastel taro extract cream blended with fresh cow milk, honeycomb syrup, and chewy dark boba pearls.',
    price: 349,
    category: 'Bubble Tea',
    image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.8,
    prepTime: '10'
  },
  {
    id: 'seed-biryani',
    name: 'Fragrant Sindhi Chicken Biryani',
    description: 'Aromatic basmati rice layered on slow flame with spicy Sindhi spices, juicy marinated chicken pieces, and saffron syrup.',
    price: 449,
    category: 'Chicken Rice',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.9,
    prepTime: '22'
  },
  {
    id: 'seed-kebab',
    name: 'Lahori Seekh Kabab Platter',
    description: 'Three skewered flame-grilled minced beef seekh kababs served with spicy mint yogurt dip, onions, and baked nan.',
    price: 649,
    category: 'Offers',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.7,
    prepTime: '18'
  },
  {
    id: 'seed-crispy-burger',
    name: 'Zinger Crunch Burger & Fries',
    description: 'Crispy fried chicken breast fillet inside toasted sesame buns with iceberg lettuce, black pepper mayo, and gold crinkle fries.',
    price: 499,
    category: 'Offers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.8,
    prepTime: '15'
  },
  {
    id: 'seed-chaat',
    name: 'Spicy Dahi Samosa Chaat',
    description: 'Crushed potato samosas embedded inside spiced sweet chickpeas, whisked yogurt, and dynamic sweet-and-sour tamarind sauces.',
    price: 199,
    category: 'Offers',
    image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.6,
    prepTime: '8'
  },
  {
    id: 'seed-matcha-tea',
    name: 'Matcha Boba Green Drink',
    description: 'Stone-ground organic matcha whisked with oat milk, organic brown sugar, crushed ice, and sweet tapioca bobas.',
    price: 399,
    category: 'Bubble Tea',
    image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.5,
    prepTime: '12'
  },
  {
    id: 'seed-lava-cake',
    name: 'Molten Lava Chocolate Cake',
    description: 'Warm fudge cake with an oozing warm chocolate center, dusted with powdered sugar and served with a single cherry.',
    price: 299,
    category: 'Offers',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.9,
    prepTime: '15'
  },
  {
    id: 'seed-electrician',
    name: 'Professional Home Electrician (Visit & Diagnostic)',
    description: 'Home Electrician Visit & Diagnostic check (Visiting fee Rs. 500). Baki jo khrcha/repair cost hogi, technician check kar ke spot pe bataega.',
    price: 500,
    category: 'Services',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.9,
    prepTime: '25'
  },
  {
    id: 'seed-ac-service',
    name: 'Inverter Air Conditioner Wash & Service (Diagnostic Visit)',
    description: 'Home Inverter A/C inspection & Diagnostic wash check (Visiting fee Rs. 500). Baki jo gas fill ya repair ka kharcha hoga, technician check kar ke spot pe bataega.',
    price: 500,
    category: 'Services',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop',
    available: true,
    rating: 4.8,
    prepTime: '45'
  }
];

export default function App() {
  // Core Profiles & Controls State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(SEED_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  
  // View states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAdminView, setIsAdminView] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState<'shop' | 'tracking'>('shop');
  
  // Active dynamic toast notification pushes
  const [activeToast, setActiveToast] = useState<{ id: string; title: string; body: string } | null>(null);

  // Fallback indicator when firebase rules or network issues exist
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);

  // Dynamic delivery fee managed live from Firestore setting node
  const [deliveryFee, setDeliveryFee] = useState<number>(49);

  // Synchronize dynamic delivery fee from Firestore
  useEffect(() => {
    try {
      const docRef = doc(db, 'settings', 'delivery_config');
      const unsubscribe = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data?.fee === 'number') {
            setDeliveryFee(data.fee);
          }
        } else {
          setDoc(docRef, { fee: 49 }).catch(console.error);
        }
      }, (err) => {
        console.warn('Fallback loading of delivery fee. Using default (49).', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.error('Error loading delivery configuration', e);
    }
  }, []);

  const handleUpdateDeliveryFee = async (newFee: number) => {
    try {
      const docRef = doc(db, 'settings', 'delivery_config');
      await setDoc(docRef, { fee: newFee }, { merge: true });
      setDeliveryFee(newFee);
      triggerInAppPushNotification('Delivery Fee Updated', `Delivery charge successfully adjusted to Rs. ${newFee}!`);
    } catch (err) {
      console.error(err);
      setDeliveryFee(newFee);
      triggerInAppPushNotification('Update Delivery Fee', `Local state updated to Rs. ${newFee} (Firestore Offline)`);
    }
  };

  // Check LocalStorage on boot for Cart items
  useEffect(() => {
    const savedCart = localStorage.getItem('dadu_cart_item_basket');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error loading saved cart items', e);
      }
    }
  }, []);

  // Sync basket cart to LocalStorage
  const updateCartState = (newCart: OrderItem[]) => {
    setCart(newCart);
    localStorage.setItem('dadu_cart_item_basket', JSON.stringify(newCart));
  };

  // 1. Listen to Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const docRef = doc(db, 'users', user.uid);
          let docSnap;
          try {
            docSnap = await getDoc(docRef);
          } catch (fbErr) {
            handleFirestoreError(fbErr, OperationType.GET, `users/${user.uid}`);
          }
          if (docSnap && docSnap.exists()) {
            const profile = docSnap.data() as UserProfile;
            
            const isMeerali = user.email?.toLowerCase() === 'ghulammeerali120@gmail.com' || user.email === '03277004471@dadu247.com' || profile.phone === '03277004471';
            if (isMeerali) {
              profile.role = 'admin';
              profile.name = 'meerali120';
              profile.phone = '03277004471';
              try {
                await setDoc(docRef, { role: 'admin', name: 'meerali120', phone: '03277004471' }, { merge: true });
              } catch (e) {
                console.error(e);
              }
            } else {
              profile.role = 'user'; // Ensure standard guests are strict standard users without admin bypass
            }

            setUserProfile(profile);
            
            // Auto switch to admin console if they are an admin
            if (profile.role === 'admin') {
              setIsAdminView(true);
            }
          } else {
            // Setup default database profiles
            const isMeerali = user.email?.toLowerCase() === 'ghulammeerali120@gmail.com' || user.email === '03277004471@dadu247.com';
            const defaultProf: UserProfile = {
              uid: user.uid,
              email: user.email || '',
              role: isMeerali ? 'admin' : 'user',
              name: isMeerali ? 'meerali120' : (user.displayName || 'Registered User'),
              phone: isMeerali ? '03277004471' : '',
              address: isMeerali ? 'Main Dadu Admin Office' : '',
              createdAt: Date.now()
            };
            try {
              await setDoc(docRef, defaultProf);
            } catch (fbErr) {
              handleFirestoreError(fbErr, OperationType.WRITE, `users/${user.uid}`);
            }
            setUserProfile(defaultProf);
          }
        } catch (err) {
          console.error('Auth error falling back to local guest profile', err);
          // Recoil as local guest
          const isMeerali = user.email?.toLowerCase() === 'ghulammeerali120@gmail.com' || user.email === '03277004471@dadu247.com';
          setUserProfile({
            uid: user.uid,
            email: user.email || 'guest@dadu247.com',
            role: isMeerali ? 'admin' : 'user',
            name: isMeerali ? 'meerali120' : 'Registered User (Local Mode)',
            phone: isMeerali ? '03277004471' : '',
            address: isMeerali ? 'Main Dadu Admin Office' : '',
            createdAt: Date.now()
          });
          setUsingLocalFallback(true);
        }
      } else {
        setUserProfile(null);
        setIsAdminView(false);
        setCurrentTab('shop');
      }
    });

    return () => unsubscribe();
  }, []);

  // Helper trigger to display toast push notifications in-app
  const triggerInAppPushNotification = (title: string, body: string) => {
    const id = Date.now().toString();
    setActiveToast({ id, title, body });
    
    // Play a delightful micro-notification beep
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 note (happy chime)
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      // Audio context block bypass safely
    }

    setTimeout(() => {
      setActiveToast(prev => prev?.id === id ? null : prev);
    }, 4500);
  };

  // 2. Real-time menu items observer
  useEffect(() => {
    let unsubscribeMenu = () => {};
    try {
      unsubscribeMenu = onSnapshot(collection(db, 'menu'), (snap) => {
        if (!snap.empty) {
          const items: MenuItem[] = [];
          snap.forEach((d) => {
            items.push({ id: d.id, ...d.data() } as MenuItem);
          });
          setMenuItems(items);

          // Robust check: Ensure all SEED_MENU_ITEMS (like electrician and home services) are imported into Firestore or kept updated
          SEED_MENU_ITEMS.forEach(async (item) => {
            const matched = items.find((loaded) => loaded.id === item.id);
            if (!matched || matched.price !== item.price || matched.description !== item.description) {
              try {
                await setDoc(doc(db, 'menu', item.id), item);
              } catch (e) {
                console.warn('Error syncing updated/missing seed item', e);
              }
            }
          });
        } else {
          // If Firestore menu is completely empty, automatically seed first batch
          SEED_MENU_ITEMS.forEach(async (item) => {
            try {
              await setDoc(doc(db, 'menu', item.id), item);
            } catch (e) {
              console.error('Error seeding items offline', e);
            }
          });
        }
      }, (err) => {
        console.warn('Realtime menu listener failed, using hardcoded seeding arrays.', err);
        setUsingLocalFallback(true);
        handleFirestoreError(err, OperationType.LIST, 'menu');
      });
    } catch (error) {
      console.error(error);
    }

    return () => unsubscribeMenu();
  }, []);

  // 3. Realtime orders observer based on user profile
  useEffect(() => {
    if (!userProfile) {
      setOrders([]);
      return;
    }

    let unsubscribeOrders = () => {};
    try {
      // Admins see all orders; Users see only theirs
      const ordersCol = collection(db, 'orders');
      const q = userProfile.role === 'admin' 
        ? query(ordersCol, orderBy('createdAt', 'desc'))
        : query(ordersCol, where('userId', '==', userProfile.uid));

      unsubscribeOrders = onSnapshot(q, (snap) => {
        const ords: Order[] = [];
        snap.forEach((d) => {
          ords.push({ id: d.id, ...d.data() } as Order);
        });
        
        // Listen to changes to send push notifications
        if (ords.length > 0 && orders.length > 0) {
          ords.forEach(newO => {
            const oldO = orders.find(o => o.id === newO.id);
            if (oldO && oldO.status !== newO.status) {
              triggerInAppPushNotification(
                `dadu24#7 Order Updates`,
                `Hi ${newO.userName}, order status updated to "${newO.status}"!`
              );
            }
          });
        }

        setOrders(ords.sort((a,b) => b.createdAt - a.createdAt));
      }, (err) => {
        console.warn('Orders listener fallback', err);
        setUsingLocalFallback(true);
        handleFirestoreError(err, OperationType.LIST, 'orders');
      });
    } catch (error) {
      console.error(error);
    }

    return () => unsubscribeOrders();
  }, [userProfile, orders.length]);

  // 4. Realtime Notifications observer
  useEffect(() => {
    if (!userProfile) {
      setNotifications([]);
      return;
    }

    let unsubscribeNotif = () => {};
    try {
      const notifCol = query(
        collection(db, 'notifications'), 
        where('userId', '==', userProfile.uid)
      );

      unsubscribeNotif = onSnapshot(notifCol, (snap) => {
        const notifs: AppNotification[] = [];
        snap.forEach((d) => {
          notifs.push({ id: d.id, ...d.data() } as AppNotification);
        });
        
        // Push notification popup trigger on new arrivals
        if (notifs.length > notifications.length) {
          const incoming = notifs.filter(n => !notifications.some(old => old.id === n.id));
          if (incoming.length > 0) {
            triggerInAppPushNotification(incoming[0].title, incoming[0].body);
          }
        }

        setNotifications(notifs.sort((a,b) => b.createdAt - a.createdAt));
      }, (err) => {
        console.warn('Notifications Snapshot block fallback', err);
        handleFirestoreError(err, OperationType.LIST, 'notifications');
      });
    } catch (error) {
      console.error(error);
    }

    return () => unsubscribeNotif();
  }, [userProfile, notifications.length]);

  // Handle Cart Updates
  const handleAddToCart = (item: MenuItem) => {
    const existing = cart.find(ci => ci.menuItemId === item.id);
    if (existing) {
      const updated = cart.map(ci => 
        ci.menuItemId === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
      );
      updateCartState(updated);
    } else {
      updateCartState([...cart, {
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        image: item.image,
        category: item.category
      }]);
    }
  };

  const handleRemoveFromCart = (menuItemId: string) => {
    const existing = cart.find(ci => ci.menuItemId === menuItemId);
    if (!existing) return;

    if (existing.quantity > 1) {
      const updated = cart.map(ci => 
        ci.menuItemId === menuItemId ? { ...ci, quantity: ci.quantity - 1 } : ci
      );
      updateCartState(updated);
    } else {
      const updated = cart.filter(ci => ci.menuItemId !== menuItemId);
      updateCartState(updated);
    }
  };

  const handleClearCart = () => {
    updateCartState([]);
  };

  // Update recipient delivery address inside Firebase / State
  const handleUpdateAddress = async (newAddress: string) => {
    if (!userProfile) return;
    try {
      const userRef = doc(db, 'users', userProfile.uid);
      await updateDoc(userRef, { address: newAddress });
      setUserProfile(prev => prev ? { ...prev, address: newAddress } : null);
      
      triggerInAppPushNotification('Details Updated', 'Your delivery location address has been updated successfully!');
    } catch (err) {
      console.warn('Fallback update address', err);
      setUserProfile(prev => prev ? { ...prev, address: newAddress } : null);
    }
  };

  // Submit absolute COD orders
  const handleSubmitOrder = async (recipientDetails: { name: string; phone: string; address: string }) => {
    if (!userProfile) return;

    try {
      // Calculate order subtotal
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const deliveryFeeAmount = subtotal > 0 ? deliveryFee : 0;
      const totalAmount = subtotal + deliveryFeeAmount;

      const newOrder: Omit<Order, 'id'> = {
        userId: userProfile.uid,
        userName: recipientDetails.name || userProfile.name || 'Registered User',
        userPhone: recipientDetails.phone || userProfile.phone || '',
        userAddress: recipientDetails.address || userProfile.address || '',
        items: cart,
        totalAmount,
        status: 'Pending',
        createdAt: Date.now(),
        paymentMethod: 'COD',
        estimatedDeliveryTime: '25 mins',
        driverName: 'Assigning rider crew...'
      };

      // 1. Add order inside Firebase
      let orderId = 'local-' + Math.random().toString(36).substring(4);
      try {
        const orderRef = await addDoc(collection(db, 'orders'), newOrder);
        orderId = orderRef.id;
      } catch (fbErr) {
        console.warn('Firebase order insertion failed. Saving locally and simulating.', fbErr);
        // Save to local reactive buffer
        const ordObj: Order = { id: orderId, ...newOrder };
        setOrders(prev => [ordObj, ...prev]);
        setUsingLocalFallback(true);
      }

      // 2. Update user profile details so we save address & phone for subsequent orders!
      // SPECIFIC CRITERIA: Ask once, reuse afterwards!
      try {
        const userRef = doc(db, 'users', userProfile.uid);
        await updateDoc(userRef, {
          name: recipientDetails.name,
          phone: recipientDetails.phone,
          address: recipientDetails.address
        });
      } catch (e) {
        console.warn('Profile save bypass', e);
      }

      setUserProfile(prev => prev ? {
        ...prev,
        name: recipientDetails.name,
        phone: recipientDetails.phone,
        address: recipientDetails.address
      } : null);

      // 3. Clear shopping cart
      updateCartState([]);

      // 4. Trigger in-app push and switch to tracking board
      triggerInAppPushNotification('Order Placed! 🎉', `Thank you ${recipientDetails.name}! Your Rs. ${totalAmount} order was placed via Cash on Delivery.`);
      setCurrentTab('tracking');

      // 5. Automatic status transition simulator
      // Advanced feature: Slowly auto-advances status to make tracking feel incredibly alive!
      let currentStage: Order['status'] = 'Pending';
      const intervals = [
        { status: 'Accepted' as const, time: 8000, body: 'Good news! dadu24#7 Kitchen has confirmed your meal.' },
        { status: 'Preparing' as const, time: 20000, body: 'Chef is now cooking your fresh dishes warm.' },
        { status: 'Out for Delivery' as const, time: 35000, body: 'Rider Asif Ali is speeding with your delivery container!' },
        { status: 'Delivered' as const, time: 55000, body: 'Enjoy your hot delicious meal! Cash on delivery cleared.' }
      ];

      intervals.forEach((stage) => {
        setTimeout(async () => {
          try {
            const ordDocRef = doc(db, 'orders', orderId);
            await updateDoc(ordDocRef, { 
              status: stage.status,
              driverName: stage.status === 'Out for Delivery' || stage.status === 'Delivered' ? 'Asif Ali' : 'Assigning rider crew...',
              estimatedDeliveryTime: stage.status === 'Delivered' ? 'Delivered' : '12 mins'
            });

            // Log corresponding Push Notification
            await addDoc(collection(db, 'notifications'), {
              userId: userProfile.uid,
              title: `Order #${orderId.substring(0,6)}: ${stage.status}`,
              body: stage.body,
              createdAt: Date.now(),
              read: false,
              orderId
            });
          } catch (e) {
            // Local state updater if firebase block is locked
            setOrders(prev => prev.map(o => o.id === orderId 
              ? { 
                  ...o, 
                  status: stage.status,
                  driverName: stage.status === 'Out for Delivery' || stage.status === 'Delivered' ? 'Asif Ali' : 'Assigning rider crew...',
                  estimatedDeliveryTime: stage.status === 'Delivered' ? 'Delivered' : '12 mins'
                } 
              : o
            ));
            
            setNotifications(prev => [
              {
                id: Math.random().toString(),
                userId: userProfile.uid,
                title: `Order #${orderId.substring(0,6)}: ${stage.status}`,
                body: stage.body,
                createdAt: Date.now(),
                read: false,
                orderId
              },
              ...prev
            ]);
          }
        }, stage.time);
      });

    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error scheduling order.');
    }
  };

  // ================= ADMIN FUNCTIONS =================

  const handleAddMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    try {
      const customId = 'dish-' + Date.now().toString();
      const menuRef = doc(db, 'menu', customId);
      await setDoc(menuRef, { ...item, id: customId });
      
      triggerInAppPushNotification('Menu Changed', `New item "${item.name}" registered successfully.`);
    } catch (err) {
      console.warn('Local menu add fallback', err);
      const completeItem: MenuItem = { id: 'local-' + Date.now().toString(), ...item };
      setMenuItems(prev => [...prev, completeItem]);
    }
  };

  const handleUpdatePrice = async (id: string, newPrice: number) => {
    try {
      const menuRef = doc(db, 'menu', id);
      await updateDoc(menuRef, { price: newPrice });
      
      triggerInAppPushNotification('Price Changed', `Item price updated to Rs. ${newPrice}`);
    } catch (err) {
      console.warn('Local price change', err);
      setMenuItems(prev => prev.map(m => m.id === id ? { ...m, price: newPrice } : m));
    }
  };

  const handleToggleAvailability = async (id: string, current: boolean) => {
    const nextState = !current;
    try {
      const menuRef = doc(db, 'menu', id);
      await updateDoc(menuRef, { available: nextState });
      
      triggerInAppPushNotification('Availability Toggle', `Culinary item is now ${nextState ? 'Available' : 'Sold Out'}`);
    } catch (err) {
      console.warn('Local availability toggle', err);
      setMenuItems(prev => prev.map(m => m.id === id ? { ...m, available: nextState } : m));
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    try {
      const menuRef = doc(db, 'menu', id);
      await deleteDoc(menuRef);
      
      triggerInAppPushNotification('Dish Removed', 'Culinary dish removed from directory.');
    } catch (err) {
      console.warn('Local delete menu item', err);
      setMenuItems(prev => prev.filter(m => m.id !== id));
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: Order['status'], driver?: string, eta?: string) => {
    try {
      const docRef = doc(db, 'orders', id);
      await updateDoc(docRef, {
        status,
        driverName: driver || 'Rider Asif Ali',
        estimatedDeliveryTime: eta || '15 mins'
      });

      // Retrieve associated order user uid to send them a formal Notification log
      const ordSnap = await getDoc(docRef);
      if (ordSnap.exists()) {
        const orderData = ordSnap.data() as Order;
        
        await addDoc(collection(db, 'notifications'), {
          userId: orderData.userId,
          title: `Order Status: ${status}`,
          body: `Hi ${orderData.userName}, your order of amount Rs. ${orderData.totalAmount} is now marked as [${status}]. Enjoy your food!`,
          createdAt: Date.now(),
          read: false,
          orderId: id
        });
      }
    } catch (err) {
      console.warn('Local order status update fallback', err);
      setOrders(prev => prev.map(o => o.id === id 
        ? { 
            ...o, 
            status, 
            driverName: driver || 'Rider Asif Ali', 
            estimatedDeliveryTime: eta || '15 mins' 
          } 
        : o
      ));
    }
  };

  const handleSimulatePushNotification = async (orderId: string, title: string, message: string) => {
    try {
      const ordSnap = await getDoc(doc(db, 'orders', orderId));
      if (ordSnap.exists()) {
        const orderData = ordSnap.data() as Order;
        
        await addDoc(collection(db, 'notifications'), {
          userId: orderData.userId,
          title,
          body: message,
          createdAt: Date.now(),
          read: false,
          orderId
        });
        
        alert('Simulation notice dispatched successfully!');
      }
    } catch (e) {
      console.warn('Local notification trigger fallback', e);
      const targetOrder = orders.find(o => o.id === orderId);
      if (targetOrder) {
        setNotifications(prev => [
          {
            id: Math.random().toString(),
            userId: targetOrder.userId,
            title,
            body: message,
            createdAt: Date.now(),
            read: false,
            orderId
          },
          ...prev
        ]);
        triggerInAppPushNotification(title, message);
      }
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const docRef = doc(db, 'notifications', id);
      await updateDoc(docRef, { read: true });
    } catch (e) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  const handleClearNotifications = async () => {
    if (!userProfile) return;
    try {
      const querySnap = await getDocs(
        query(collection(db, 'notifications'), where('userId', '==', userProfile.uid))
      );
      querySnap.forEach(async (docSnap) => {
        await deleteDoc(doc(db, 'notifications', docSnap.id));
      });
    } catch (e) {
      setNotifications([]);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      triggerInAppPushNotification('Logged Out', 'Successfully logged out of your session.');
    } catch (e) {
      setUserProfile(null);
      setIsAdminView(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-100 flex flex-col justify-between font-sans selection:bg-orange-600/30 selection:text-orange-500">
      
      {/* 1. Header Toolbar */}
      <FoodpandaHeader
        userProfile={userProfile}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onCartClick={() => setIsCartOpen(true)}
        onAuthClick={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onNavigateToAdmin={() => {
          setIsAdminView(true);
          setCurrentTab('shop');
        }}
        onNavigateToUserOrders={() => {
          setCurrentTab('tracking');
          setIsAdminView(false);
          window.scrollTo({ top: 320, behavior: 'smooth' });
        }}
        isAdminView={isAdminView}
        onExitAdminView={() => {
          setIsAdminView(false);
          setCurrentTab('shop');
        }}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onClearNotifications={handleClearNotifications}
      />

      {/* 2. Primary Page Body Layout */}
      <main className="flex-1">
        {isAdminView && userProfile?.role === 'admin' ? (
          /* ============= ADMIN WORKSPACE PANEL ============= */
          <AdminPanel
            menuItems={menuItems}
            orders={orders}
            onAddMenuItem={handleAddMenuItem}
            onUpdatePrice={handleUpdatePrice}
            onToggleAvailability={handleToggleAvailability}
            onDeleteMenuItem={handleDeleteMenuItem}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSimulatePushNotification={handleSimulatePushNotification}
            onClose={() => setIsAdminView(false)}
            deliveryFee={deliveryFee}
            onUpdateDeliveryFee={handleUpdateDeliveryFee}
          />
        ) : (
          /* ============= USER COMMERCE PLATFORM ============= */
          <div className="animate-in fade-in duration-300">
            {currentTab === 'shop' ? (
              <>
                {/* Hero / Promo Banners & Categories Circle Filters */}
                <FoodpandaHero 
                  onCategorySelect={setSelectedCategory} 
                  activeCategory={selectedCategory} 
                />

                {/* Main Food panda menu list feed */}
                <MenuSection
                  menuItems={menuItems}
                  cartItems={cart}
                  onAddToCart={handleAddToCart}
                  onRemoveFromCart={handleRemoveFromCart}
                  selectedCategory={selectedCategory}
                  searchTerm={searchTerm}
                />
              </>
            ) : (
              /* REALTIME TRACKING MODULE */
              <OrderTracking
                orders={orders}
                onClose={() => setCurrentTab('shop')}
              />
            )}
          </div>
        )}

      </main>

      {/* 3. Footer element (Elegant Dark style) */}
      <footer className="bg-[#121212] text-gray-100 border-t border-gray-800 py-10 sm:py-14 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-4 gap-8 text-left">
          
          <div className="space-y-3">
            <h4 className="font-black text-orange-500 text-lg tracking-tight flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center text-[11px] font-black italic text-black shrink-0">D24</span>
              <span>dadu24#7</span>
            </h4>
            <p className="text-gray-400 text-xs leading-relaxed">
              Dadu’s ultimate food delivery & services platform. Craving delicious pizza, chilled bubble tea, or spicy biryani? We deliver within 25 minutes flat in pristine hot insulated containers.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-extrabold uppercase font-mono text-gray-500 text-[10px] tracking-wider">Culinary Foods</h4>
            <ul className="space-y-1.5 text-gray-400 font-medium">
              <li><button onClick={() => { setSelectedCategory('Pizza'); setCurrentTab('shop'); }} className="hover:text-orange-500 cursor-pointer transition-colors">Local Pepperoni Pizza</button></li>
              <li><button onClick={() => { setSelectedCategory('Bubble Tea'); setCurrentTab('shop'); }} className="hover:text-orange-500 cursor-pointer transition-colors">Creamy Tapioca Milk Tea</button></li>
              <li><button onClick={() => { setSelectedCategory('Chicken Rice'); setCurrentTab('shop'); }} className="hover:text-orange-500 cursor-pointer transition-colors">Sindhi Chicken Biryani</button></li>
              <li><button onClick={() => { setSelectedCategory('all'); setCurrentTab('shop'); }} className="hover:text-orange-500 cursor-pointer transition-colors">Lahori Seekh Kababs</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-extrabold uppercase font-mono text-gray-500 text-[10px] tracking-wider">Account Operations</h4>
            <ul className="space-y-1.5 text-gray-400 font-medium">
              <li><button onClick={() => setIsAuthOpen(true)} className="hover:text-orange-500 cursor-pointer transition-colors">Login / Create Account</button></li>
              <li><button onClick={() => { setCurrentTab('tracking'); }} className="hover:text-orange-500 cursor-pointer transition-colors">My Historic Orders</button></li>
              <li><button onClick={() => { setIsAdminView(true); }} className="hover:text-orange-500 cursor-pointer transition-colors">Admin Controller Console</button></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-extrabold uppercase font-mono text-gray-500 text-[10px] tracking-wider">Platform Shield</h4>
            <ul className="space-y-1.5 text-gray-400 text-xs">
              <li>📍 Sector A, Main Bypass Rd, Dadu, Pakistan</li>
              <li>💬 WhatsApp Group & Admin Support: <a href="https://wa.me/9232770071" target="_blank" rel="noreferrer" className="text-green-400 font-black hover:underline cursor-pointer">032770071 (Click to Chat)</a></li>
              <li>⏰ Daily Operation Hours: 12:00 PM - 3:00 AM</li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-gray-800 mt-10 pt-6 text-center text-gray-500 font-medium text-[11px] flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 dadu24#7 Delivery Network. Crafted with pure elegant dark theme, React & Firebase.</p>
          <div className="flex gap-4">
            <span className="hover:underline cursor-pointer hover:text-orange-500 transition-colors">Security Policy</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer hover:text-orange-500 transition-colors">Terms of Service</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer hover:text-orange-500 transition-colors">Local Delivery Guidelines</span>
          </div>
        </div>
      </footer>

      {/* ================= OVERLAYS / SIDE DRAWERS ================= */}

      {/* A. Dynamic Slide-Over Basket Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={handleClearCart}
        userProfile={userProfile}
        onUpdateAddress={handleUpdateAddress}
        onSubmitOrder={handleSubmitOrder}
        onAuthTrigger={() => {
          setIsCartOpen(false);
          setIsAuthOpen(true);
        }}
        userOrdersCount={orders.length}
        deliveryFee={deliveryFee}
      />

      {/* B. Dynamic Secure Auth popup modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(profile) => {
          setUserProfile(profile);
          triggerInAppPushNotification(`Welcome, ${profile.name}!`, `You have successfully authenticated via Firebase standard.`);
          if (profile.role === 'admin') {
            setIsAdminView(true);
          }
        }}
      />

      {/* C. Interactive Slide-in Toast Push Notification elements */}
      {activeToast && (
        <div 
          id="popover_push_notification_toast"
          className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-[#121212] text-gray-100 p-4 rounded-2xl shadow-2xl flex items-start gap-3 border border-orange-500/20 shadow-orange-500/10 animate-in slide-in-from-bottom-12 duration-300"
        >
          <div className="p-2 bg-orange-500/10 text-orange-500 rounded-xl mt-0.5 shrink-0 animate-bounce">
            <Bell size={18} className="fill-current" />
          </div>
          <div className="flex-1 text-left">
            <div className="flex justify-between items-center">
              <h5 className="font-extrabold text-sm text-white">{activeToast.title}</h5>
              <span className="text-[9px] bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">Notice</span>
            </div>
            <p className="text-xs text-gray-300 mt-1 font-medium leading-relaxed">
              {activeToast.body}
            </p>
          </div>
          <button 
            onClick={() => setActiveToast(null)}
            className="text-gray-400 hover:text-white hover:scale-105 shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* D. Floating WhatsApp Badge Action */}
      <a
        href="https://wa.me/9232770071"
        target="_blank"
        rel="noopener noreferrer"
        title="Live WhatsApp Support"
        className="fixed bottom-6 left-6 sm:bottom-8 sm:left-8 z-50 flex items-center gap-2 p-3 bg-green-500 hover:bg-green-600 text-black font-black text-xs uppercase tracking-wider rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95 cursor-pointer border border-green-400"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
        </span>
        <span>WhatsApp Helpline: 032770071</span>
      </a>

    </div>
  );
}
