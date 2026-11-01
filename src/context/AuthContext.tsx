import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs,
  onSnapshot
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole;
  isAdmin: boolean;
  isSupervisor: boolean;
  isWorker: boolean;
  loading: boolean;
  authError: string | null;
  allUsers: UserProfile[];
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string, role: UserRole, department?: string, phone?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  clearError: () => void;
  quickDemoLogin: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_BOOTSTRAP_EMAIL = 'mahmoudkhater989@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            setProfile(userDoc.data() as UserProfile);
          } else {
            // New user bootstrap
            const isBootstrappedAdmin = currentUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              name: currentUser.displayName || currentUser.email?.split('@')[0] || 'مستخدم جديد',
              email: currentUser.email || '',
              role: isBootstrappedAdmin ? 'admin' : 'safety_supervisor',
              department: 'إدارة السلامة والصحة المهنية',
              phone: '+966 50 123 4567',
              company: 'SAFE SITE Industrial Operations',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };

            await setDoc(userDocRef, newProfile);
            setProfile(newProfile);

            if (isBootstrappedAdmin) {
              await setDoc(doc(db, 'admins', currentUser.uid), {
                uid: currentUser.uid,
                email: currentUser.email,
                assignedAt: new Date().toISOString()
              });
            }
          }
        } catch (err) {
          console.error('Failed fetching user profile:', err);
          // Fallback profile if offline
          setProfile({
            uid: currentUser.uid,
            name: currentUser.displayName || currentUser.email?.split('@')[0] || 'مستخدم النظام',
            email: currentUser.email || '',
            role: currentUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() ? 'admin' : 'safety_supervisor',
            department: 'إدارة السلامة',
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync users list for Admin management
  useEffect(() => {
    if (!user || profile?.role !== 'admin') return;

    const usersCol = collection(db, 'users');
    const unsub = onSnapshot(usersCol, (snap) => {
      const list: UserProfile[] = [];
      snap.forEach(d => list.push(d.data() as UserProfile));
      setAllUsers(list);
    }, (err) => {
      console.warn('Could not load all users snapshot, using fallback:', err);
    });

    return () => unsub();
  }, [user, profile?.role]);

  const signInWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'فشل تسجيل الدخول';
      setAuthError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (
    email: string, 
    pass: string, 
    name: string, 
    role: UserRole, 
    department?: string, 
    phone?: string
  ) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(res.user, { displayName: name });
      
      const isBootstrappedAdmin = email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() || role === 'admin';
      const userProfile: UserProfile = {
        uid: res.user.uid,
        name,
        email,
        role: isBootstrappedAdmin ? 'admin' : role,
        department: department || 'إدارة السلامة الصناعية',
        phone: phone || '',
        company: 'SAFE SITE Operations',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', res.user.uid), userProfile);
      if (isBootstrappedAdmin) {
        await setDoc(doc(db, 'admins', res.user.uid), {
          uid: res.user.uid,
          email,
          assignedAt: new Date().toISOString()
        });
      }
      setProfile(userProfile);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'فشل إنشاء الحساب';
      setAuthError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'فشل تسجيل الدخول بجوجل';
      setAuthError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setProfile(null);
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      await updateDoc(userDocRef, {
        role: newRole,
        updatedAt: new Date().toISOString()
      });

      if (newRole === 'admin') {
        await setDoc(doc(db, 'admins', userId), {
          uid: userId,
          assignedAt: new Date().toISOString()
        });
      }

      setAllUsers(prev => prev.map(u => u.uid === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const quickDemoLogin = async (demoRole: UserRole) => {
    // Allows testing permissions seamlessly
    if (user && profile) {
      const updated = { ...profile, role: demoRole };
      setProfile(updated);
      try {
        await updateDoc(doc(db, 'users', user.uid), { role: demoRole });
      } catch (e) {
        console.warn('Updated role locally for demo session', e);
      }
    }
  };

  const role: UserRole = profile?.role || (user?.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() ? 'admin' : 'worker_contractor');
  const isAdmin = role === 'admin';
  const isSupervisor = role === 'safety_supervisor' || isAdmin;
  const isWorker = role === 'worker_contractor';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isAdmin,
        isSupervisor,
        isWorker,
        loading,
        authError,
        allUsers,
        signInWithEmail,
        signUpWithEmail,
        loginWithGoogle,
        logout,
        updateUserRole,
        clearError: () => setAuthError(null),
        quickDemoLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
