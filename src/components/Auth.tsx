// import React, { useState } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { Calendar, UserPlus, LogIn } from 'lucide-react';

// export function Auth() {
//   const [isSignUp, setIsSignUp] = useState(false);
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [name, setName] = useState('');
//   const [role, setRole] = useState<'event_maker' | 'participant'>('participant');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);

//   const { signIn, signUp } = useAuth();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);

//     try {
//       if (isSignUp) {
//         await signUp(email, password, name, role);
//       } else {
//         await signIn(email, password);
//       }
//     } catch (err: any) {
//       setError(err.message || 'Authentication failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
//         <div className="flex items-center justify-center gap-2 mb-8">
//           <Calendar className="w-10 h-10 text-blue-600" />
//           <span className="text-3xl text-gray-900">EventHub</span>
//         </div>

//         <div className="text-center mb-8">
//           <h2 className="text-2xl text-gray-900 mb-2">
//             {isSignUp ? 'Create Account' : 'Welcome Back'}
//           </h2>
//           <p className="text-gray-600">
//             {isSignUp 
//               ? 'Join our community of event organizers and participants'
//               : 'Sign in to discover and manage events'
//             }
//           </p>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           {isSignUp && (
//             <div>
//               <label className="block text-gray-700 mb-2">Full Name</label>
//               <input
//                 type="text"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//                 placeholder="John Doe"
//                 required
//               />
//             </div>
//           )}

//           <div>
//             <label className="block text-gray-700 mb-2">Email</label>
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//               placeholder="you@example.com"
//               required
//             />
//           </div>

//           <div>
//             <label className="block text-gray-700 mb-2">Password</label>
//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//               placeholder="••••••••"
//               required
//             />
//           </div>

//           {isSignUp && (
//             <div>
//               <label className="block text-gray-700 mb-2">I want to...</label>
//               <div className="space-y-2">
//                 <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
//                   <input
//                     type="radio"
//                     name="role"
//                     value="participant"
//                     checked={role === 'participant'}
//                     onChange={(e) => setRole(e.target.value as 'participant')}
//                     className="w-4 h-4 text-blue-600"
//                   />
//                   <div className="ml-3">
//                     <div className="text-gray-900">Join as Participant</div>
//                     <div className="text-gray-500 text-sm">Discover and register for events</div>
//                   </div>
//                 </label>

//                 <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
//                   <input
//                     type="radio"
//                     name="role"
//                     value="event_maker"
//                     checked={role === 'event_maker'}
//                     onChange={(e) => setRole(e.target.value as 'event_maker')}
//                     className="w-4 h-4 text-blue-600"
//                   />
//                   <div className="ml-3">
//                     <div className="text-gray-900">Join as Event Maker</div>
//                     <div className="text-gray-500 text-sm">Create and manage events</div>
//                   </div>
//                 </label>
//               </div>
//             </div>
//           )}

//           {error && (
//             <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
//               {error}
//             </div>
//           )}

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//           >
//             {loading ? (
//               'Loading...'
//             ) : isSignUp ? (
//               <>
//                 <UserPlus className="w-5 h-5" />
//                 Create Account
//               </>
//             ) : (
//               <>
//                 <LogIn className="w-5 h-5" />
//                 Sign In
//               </>
//             )}
//           </button>
//         </form>

//         <div className="mt-6 text-center">
//           <button
//             onClick={() => {
//               setIsSignUp(!isSignUp);
//               setError('');
//             }}
//             className="text-blue-600 hover:underline"
//           >
//             {isSignUp
//               ? 'Already have an account? Sign in'
//               : "Don't have an account? Sign up"
//             }
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, UserPlus, LogIn, Users } from 'lucide-react';

export function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'event_maker' | 'participant'>('participant');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn, signUp, signInWithGoogle } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError('Please enter your full name');
          return;
        }
        await signUp(email, password, name, role);
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      if (err.message?.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please try again.');
      } else if (err.message?.includes('already registered') || err.message?.includes('already exists')) {
        setError('This email is already registered. Please sign in instead.');
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);

    try {
      // If signing up, save the role before OAuth redirect
      if (isSignUp) {
        localStorage.setItem('pending_google_role', role);
      }
      
      console.log('🔵 Initiating Google OAuth...');
      await signInWithGoogle();
      // User will be redirected to Google, then back to the app
    } catch (err: any) {
      console.error('❌ Google OAuth error:', err);
      setError(err.message || 'Google authentication failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Calendar className="w-10 h-10 text-blue-600" />
          <span className="text-3xl font-bold text-gray-900">EventHub</span>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-gray-600">
            {isSignUp 
              ? 'Join our community of event organizers and participants'
              : 'Sign in to discover and manage events'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="John Doe"
                required
                autoComplete="name"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
            {isSignUp && (
              <p className="text-sm text-gray-500 mt-1">At least 6 characters</p>
            )}
          </div>

          {isSignUp && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                I want to...
              </label>
              <div className="space-y-3">
                <label className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  role === 'participant' 
                    ? 'border-blue-600 bg-blue-50' 
                    : 'border-gray-300 hover:border-blue-300'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="participant"
                    checked={role === 'participant'}
                    onChange={(e) => setRole(e.target.value as 'participant')}
                    className="w-4 h-4 text-blue-600 mt-1"
                  />
                  <div className="ml-3 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Users className={`w-5 h-5 ${role === 'participant' ? 'text-blue-600' : 'text-gray-600'}`} />
                      <div className="font-medium text-gray-900">Join as Participant</div>
                    </div>
                    <div className="text-gray-600 text-sm">
                      Discover and register for technology and academic events
                    </div>
                  </div>
                </label>

                <label className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  role === 'event_maker' 
                    ? 'border-indigo-600 bg-indigo-50' 
                    : 'border-gray-300 hover:border-indigo-300'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="event_maker"
                    checked={role === 'event_maker'}
                    onChange={(e) => setRole(e.target.value as 'event_maker')}
                    className="w-4 h-4 text-indigo-600 mt-1"
                  />
                  <div className="ml-3 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className={`w-5 h-5 ${role === 'event_maker' ? 'text-indigo-600' : 'text-gray-600'}`} />
                      <div className="font-medium text-gray-900">Join as Event Maker</div>
                    </div>
                    <div className="text-gray-600 text-sm">
                      Create, manage, and promote your events
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {isSignUp ? 'Creating account...' : 'Signing in...'}
              </>
            ) : isSignUp ? (
              <>
                <UserPlus className="w-5 h-5" />
                Create Account
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Sign In
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with</span>
            </div>
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-medium"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-gray-700">
              {loading ? 'Connecting...' : isSignUp ? 'Sign up with Google' : 'Sign in with Google'}
            </span>
          </button>
        </form>

        <div className="mt-6 text-center pt-6 border-t border-gray-200">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            {isSignUp
              ? 'Already have an account? Sign in'
              : "Don't have an account? Sign up"
            }
          </button>
        </div>
      </div>
    </div>
  );
}
