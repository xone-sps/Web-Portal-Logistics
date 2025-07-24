import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth'
import { ref, Ref } from 'vue'

// Your Firebase config (get this from Firebase Console)
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const googleProvider = new GoogleAuthProvider()

// Reactive user state
const currentUser: Ref<User | null> = ref(null)
const isAuthenticated = ref(false)
const firebaseToken = ref('')

// Listen for auth state changes
onAuthStateChanged(auth, async (user) => {
  currentUser.value = user
  isAuthenticated.value = !!user
  
  if (user) {
    // Get the ID token
    try {
      const token = await user.getIdToken()
      firebaseToken.value = token
      console.log('Firebase token updated:', token)
    } catch (error) {
      console.error('Error getting Firebase token:', error)
    }
  } else {
    firebaseToken.value = ''
  }
})

// Google Sign In
const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider)
    const token = await result.user.getIdToken()
    firebaseToken.value = token
    return { success: true, user: result.user, token }
  } catch (error) {
    console.error('Error signing in with Google:', error)
    return { success: false, error }
  }
}

// Sign out
const signOut = async () => {
  try {
    await auth.signOut()
    firebaseToken.value = ''
    return { success: true }
  } catch (error) {
    console.error('Error signing out:', error)
    return { success: false, error }
  }
}

// Get current token
const getCurrentToken = async () => {
  if (currentUser.value) {
    try {
      return await currentUser.value.getIdToken()
    } catch (error) {
      console.error('Error getting current token:', error)
      return null
    }
  }
  return null
}

export {
  auth,
  currentUser,
  isAuthenticated,
  firebaseToken,
  signInWithGoogle,
  signOut,
  getCurrentToken
}
