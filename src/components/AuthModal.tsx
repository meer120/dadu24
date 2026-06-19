import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  signInAnonymously
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile } from '../types';
import { X, Lock, Mail, User, Phone, MapPin, Sparkles, LogIn, UserPlus } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Log in user via phone mapped to email domain
        const loginIdentifier = phone.trim();
        if (!loginIdentifier) throw new Error('Please enter your phone number');
        const loginEmail = loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@dadu247.com`;
        
        let credentials;
        try {
          credentials = await signInWithEmailAndPassword(auth, loginEmail, password);
        } catch (signInErr: any) {
          // Auto-upgrade / create Meerali's account on first login with those credentials
          if ((loginIdentifier === '03277004471' || loginIdentifier === '03277004471@dadu247.com') && password === 'meerali120') {
            try {
              credentials = await createUserWithEmailAndPassword(auth, '03277004471@dadu247.com', password);
            } catch (createErr) {
              throw signInErr;
            }
          } else {
            throw signInErr;
          }
        }
        
        const userDocRef = doc(db, 'users', credentials.user.uid);
        let userDoc;
        try {
          userDoc = await getDoc(userDocRef);
        } catch (fbErr) {
          handleFirestoreError(fbErr, OperationType.GET, `users/${credentials.user.uid}`);
        }
        
        if (userDoc && userDoc.exists()) {
          const profileData = userDoc.data() as UserProfile;
          const isMeeraliPhone = credentials.user.email === '03277004471@dadu247.com' || profileData.phone === '03277004471';
          if (isMeeraliPhone) {
            profileData.role = 'admin';
            profileData.name = 'meerali120';
            profileData.phone = '03277004471';
            try {
              await setDoc(userDocRef, { role: 'admin', name: 'meerali120', phone: '03277004471' }, { merge: true });
            } catch (e) {
              console.error(e);
            }
          }
          onSuccess(profileData);
        } else {
          // Fallback if profile wasn't stored
          const isMeeraliPhone = credentials.user.email === '03277004471@dadu247.com';
          const defaultProfile: UserProfile = {
            uid: credentials.user.uid,
            email: credentials.user.email || '',
            role: isMeeraliPhone ? 'admin' : 'user',
            name: isMeeraliPhone ? 'meerali120' : 'Registered User',
            phone: isMeeraliPhone ? '03277004471' : loginIdentifier,
            address: isMeeraliPhone ? 'Main Dadu Admin Office' : '',
            createdAt: Date.now()
          };
          try {
            await setDoc(userDocRef, defaultProfile);
          } catch (fbErr) {
            handleFirestoreError(fbErr, OperationType.WRITE, `users/${credentials.user.uid}`);
          }
          onSuccess(defaultProfile);
        }
      } else {
        // Sign up user - mandate phone, address, and name
        if (!name.trim()) throw new Error('Please enter your name');
        if (!phone.trim()) throw new Error('Please enter your phone number');
        if (!address.trim()) throw new Error('Please enter your delivery address');
        if (!password.trim() || password.length < 6) throw new Error('Password must be at least 6 characters');
        
        const signUpEmail = `${phone.trim()}@dadu247.com`;
        const credentials = await createUserWithEmailAndPassword(auth, signUpEmail, password);
        
        const isMeeraliPhone = phone.trim() === '03277004471';
        const profile: UserProfile = {
          uid: credentials.user.uid,
          email: signUpEmail,
          role: isMeeraliPhone ? 'admin' : 'user',
          name: isMeeraliPhone ? 'meerali120' : name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          createdAt: Date.now()
        };

        try {
          await setDoc(doc(db, 'users', credentials.user.uid), profile);
        } catch (fbErr) {
          handleFirestoreError(fbErr, OperationType.WRITE, `users/${credentials.user.uid}`);
        }
        onSuccess(profile);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message || 'Authentication failed. Please check your credentials.';
      const errorCode = err.code || '';
      const docMessage = err.message || '';
      
      if (errorCode === 'auth/email-already-in-use' || docMessage.includes('auth/email-already-in-use') || docMessage.includes('email-already-in-use')) {
        friendlyMessage = 'This phone number is already registered. Please login instead! (Yeh phone number pehle se registered hai).';
      } else if (
        errorCode === 'auth/invalid-credential' || 
        errorCode === 'auth/wrong-password' || 
        errorCode === 'auth/user-not-found' ||
        docMessage.includes('auth/invalid-credential') ||
        docMessage.includes('invalid-credential') ||
        docMessage.includes('wrong-password') ||
        docMessage.includes('user-not-found')
      ) {
        friendlyMessage = 'Incorrect phone number or password. Please check and try again! (Meeerali120 admin pass check krein).';
      } else if (errorCode === 'auth/too-many-requests' || docMessage.includes('auth/too-many-requests') || docMessage.includes('too-many-requests')) {
        friendlyMessage = 'Too many failed login attempts. Your account is temporarily locked. Please try again in 2-3 minutes.';
      }
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth_modal_backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div 
        id="auth_modal_content"
        className="relative w-full max-w-md overflow-hidden bg-[#121212] border border-gray-800 shadow-2xl rounded-2xl animate-in fade-in zoom-in duration-200"
      >
        {/* Decorative Header Banner */}
        <div className="bg-gradient-to-r from-[#18181B] to-[#121212] border-b border-gray-800 p-6 text-center relative overflow-hidden">
          <div className="absolute right-0 bottom-0 top-0 left-0 bg-radial from-orange-500/5 to-transparent pointer-events-none" />
          <button 
            id="close_auth_modal"
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white hover:bg-gray-800 p-1.5 rounded-full transition-all"
          >
            <X size={20} />
          </button>
          
          <h3 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-1.5">
            dadu24<span className="text-orange-500 italic">#7</span>
          </h3>
          <p className="text-gray-400 text-xs mt-1 font-medium pb-1">
            {isLogin ? 'Welcome Back! Eat. Fast. Local.' : 'Register & Enjoy Instant Deliveries'}
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-950/40 text-red-400 text-xs rounded-lg border border-red-900/30 font-medium text-left">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin ? (
              <>
                <div className="text-left">
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 text-gray-500" size={16} />
                    <input 
                      id="auth_name_input"
                      type="text"
                      placeholder="e.g. Meerali Khan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 text-sm border border-gray-800 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all bg-[#18181D] text-gray-200"
                      required
                    />
                  </div>
                </div>

                <div className="text-left">
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 text-gray-500" size={16} />
                    <input 
                      id="auth_phone_input"
                      type="tel"
                      placeholder="e.g. 03277004471"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 text-sm border border-gray-800 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all bg-[#18181D] text-gray-200"
                      required
                    />
                  </div>
                </div>

                <div className="text-left">
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Delivery Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 text-gray-500" size={16} />
                    <input 
                      id="auth_address_input"
                      type="text"
                      placeholder="House No, Ward/Street, Dadu"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 text-sm border border-gray-800 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all bg-[#18181D] text-gray-200"
                      required
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="text-left bg-transparent">
                <label className="block text-xs font-semibold text-gray-400 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 text-gray-500" size={16} />
                  <input 
                    id="auth_phone_input"
                    type="tel"
                    placeholder="e.g. 03277004471"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-800 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all bg-[#18181D] text-gray-200"
                    required
                  />
                </div>
              </div>
            )}

            <div className="text-left bg-transparent">
              <label className="block text-xs font-semibold text-gray-400 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input 
                  id="auth_password_input"
                  type="password"
                  placeholder={isLogin ? "Password" : "Min 6 characters"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-800 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all bg-[#18181D] text-gray-200"
                  required
                />
              </div>
            </div>

            <button
              id="auth_submit_btn"
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 text-black py-2.5 px-4 rounded-xl text-sm font-black hover:bg-orange-600 transition-colors focus:outline-none cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/10"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : isLogin ? (
                <>
                  <LogIn size={16} />
                  Sign In with Phone
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Register Account
                </>
              )}
            </button>
          </form>

          {/* Toggle Login/Signup */}
          <div className="mt-5 text-center">
            <button
              id="auth_toggle_mode"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-orange-400 text-xs font-black hover:underline hover:text-orange-300 transition-colors"
            >
              {isLogin ? "Don't have an account? Register Now" : "Already have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
