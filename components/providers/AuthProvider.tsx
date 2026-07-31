'use client';

import React, {
createContext,
useContext,
useEffect,
useState,
} from 'react';

import { useRouter } from 'next/navigation';

interface User {
id: string;
email: string;
name: string;
role: string;
}

interface AuthContextType {
user: User | null;
loading: boolean;
login: (token: string, user: User) => void;
logout: () => Promise<void>;
refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
user: null,
loading: true,
login: () => {},
logout: async () => {},
refreshUser: async () => {},
});

export function AuthProvider({
children,
}: {
children: React.ReactNode;
}) {
const [user, setUser] = useState<User | null>(null);
const [loading, setLoading] = useState(true);

const router = useRouter();

async function fetchUser() {
try {
const response = await fetch('/api/auth/me', {
credentials: 'include',
cache: 'no-store',
});

  if (response.ok) {
    const data = await response.json();
    setUser(data.user);
  } else {
    setUser(null);
  }
} catch (error) {
  console.error('Failed to fetch user:', error);
  setUser(null);
} finally {
  setLoading(false);
}

}

useEffect(() => {
void fetchUser();
}, []);

function login(token: string, userObj: User) {
localStorage.setItem('sf_token', token);
setUser(userObj);
setLoading(false);
router.push('/dashboard');
}

async function logout() {
try {
await fetch('/api/auth/logout', {
method: 'POST',
credentials: 'include',
});
} finally {
localStorage.removeItem('sf_token');
setUser(null);
setLoading(false);
router.push('/login');
}
}

return (
<AuthContext.Provider
value={{
user,
loading,
login,
logout,
refreshUser: fetchUser,
}}
>
{children}
</AuthContext.Provider>
);
}

export function useAuth() {
return useContext(AuthContext);
}
