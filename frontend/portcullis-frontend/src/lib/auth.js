import { createContext, useContext } from 'react'

// Who is signed in. The provider is components/layout/AuthProvider.jsx.
// useAuth() returns { user, signedOut, signIn(user), signOut() }.
export const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

// A "next" address is only followed if it is a path on this site: one leading "/",
// not "//" and no backslash, so it cannot send the user to another site.
export const isSafeNext = (path) => typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
