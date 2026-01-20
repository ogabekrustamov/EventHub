// import React, { useState } from 'react';
// import { X, UserPlus, Calendar, Users } from 'lucide-react';
// import { useAuth } from '../contexts/AuthContext';

// interface SignUpDialogProps {
//   onClose: () => void;
// }

// export function SignUpDialog({ onClose }: SignUpDialogProps) {
//   const [step, setStep] = useState<'info' | 'role' | 'google-role'>('info');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [name, setName] = useState('');
//   const [role, setRole] = useState<'event_maker' | 'participant'>('participant');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);

//   const { signUp, signInWithGoogle } = useAuth();

//   const handleContinue = (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
    
//     // Validate inputs
//     if (!email || !password || !name) {
//       setError('Please fill in all fields');
//       return;
//     }

//     if (password.length < 6) {
//       setError('Password must be at least 6 characters');
//       return;
//     }

//     // Move to role selection
//     setStep('role');
//   };

//   const handleSubmit = async () => {
//     setError('');
//     setLoading(true);

//     try {
//       await signUp(email, password, name, role);
//       onClose();
//     } catch (err: any) {
//       // Handle specific error codes
//       if (err.message?.includes('already registered') || err.message?.includes('already exists')) {
//         setError('This email is already registered. Please sign in instead or use a different email.');
//       } else {
//         setError(err.message || 'Registration failed');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleGoogleSignIn = async () => {
//     setError('');
//     setLoading(true);

//     try {
//       await signInWithGoogle();
//       onClose();
//     } catch (err: any) {
//       setError(err.message || 'Google sign-in failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 relative">
//         <button
//           onClick={onClose}
//           className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
//         >
//           <X className="w-6 h-6" />
//         </button>

//         {step === 'info' ? (
//           <>
//             <div className="text-center mb-8">
//               <h2 className="text-2xl text-gray-900 mb-2">Create Account</h2>
//               <p className="text-gray-600">Join our community of event organizers and participants</p>
//             </div>

//             <form onSubmit={handleContinue} className="space-y-4">
//               <div>
//                 <label className="block text-gray-700 mb-2">Full Name</label>
//                 <input
//                   type="text"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//                   placeholder="John Doe"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-gray-700 mb-2">Email</label>
//                 <input
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//                   placeholder="you@example.com"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-gray-700 mb-2">Password</label>
//                 <input
//                   type="password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//                   placeholder="••••••••"
//                   required
//                   minLength={6}
//                 />
//                 <p className="text-sm text-gray-500 mt-1">At least 6 characters</p>
//               </div>

//               {error && (
//                 <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
//                   {error}
//                 </div>
//               )}

//               <button
//                 type="submit"
//                 className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
//               >
//                 Continue
//               </button>

//               {/* Divider */}
//               <div className="relative my-6">
//                 <div className="absolute inset-0 flex items-center">
//                   <div className="w-full border-t border-gray-300"></div>
//                 </div>
//                 <div className="relative flex justify-center text-sm">
//                   <span className="px-2 bg-white text-gray-500">Or continue with</span>
//                 </div>
//               </div>

//               {/* Google Sign Up */}
//               <button
//                 type="button"
//                 onClick={handleGoogleSignIn}
//                 disabled={loading}
//                 className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
//               >
//                 <svg className="w-5 h-5" viewBox="0 0 24 24">
//                   <path
//                     fill="#4285F4"
//                     d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//                   />
//                   <path
//                     fill="#34A853"
//                     d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//                   />
//                   <path
//                     fill="#FBBC05"
//                     d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
//                   />
//                   <path
//                     fill="#EA4335"
//                     d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
//                   />
//                 </svg>
//                 <span className="text-gray-700">Sign up with Google</span>
//               </button>
//             </form>
//           </>
//         ) : step === 'role' ? (
//           <>
//             <div className="text-center mb-8">
//               <h2 className="text-2xl text-gray-900 mb-2">Choose Your Role</h2>
//               <p className="text-gray-600">How would you like to use EventHub?</p>
//             </div>

//             <div className="space-y-4 mb-6">
//               <button
//                 onClick={() => setRole('participant')}
//                 className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
//                   role === 'participant'
//                     ? 'border-blue-600 bg-blue-50'
//                     : 'border-gray-300 hover:border-blue-300'
//                 }`}
//               >
//                 <div className="flex items-start gap-4">
//                   <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
//                     role === 'participant' ? 'bg-blue-100' : 'bg-gray-100'
//                   }`}>
//                     <Users className={`w-6 h-6 ${
//                       role === 'participant' ? 'text-blue-600' : 'text-gray-600'
//                     }`} />
//                   </div>
//                   <div>
//                     <div className="text-lg text-gray-900 mb-1">Join as Participant</div>
//                     <div className="text-sm text-gray-600">
//                       Discover and register for technology and academic events in your area
//                     </div>
//                   </div>
//                 </div>
//               </button>

//               <button
//                 onClick={() => setRole('event_maker')}
//                 className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
//                   role === 'event_maker'
//                     ? 'border-indigo-600 bg-indigo-50'
//                     : 'border-gray-300 hover:border-indigo-300'
//                 }`}
//               >
//                 <div className="flex items-start gap-4">
//                   <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
//                     role === 'event_maker' ? 'bg-indigo-100' : 'bg-gray-100'
//                   }`}>
//                     <Calendar className={`w-6 h-6 ${
//                       role === 'event_maker' ? 'text-indigo-600' : 'text-gray-600'
//                     }`} />
//                   </div>
//                   <div>
//                     <div className="text-lg text-gray-900 mb-1">Join as Event Maker</div>
//                     <div className="text-sm text-gray-600">
//                       Create, manage, and promote your technology and academic events
//                     </div>
//                   </div>
//                 </div>
//               </button>
//             </div>

//             {error && (
//               <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
//                 {error}
//               </div>
//             )}

//             <div className="flex gap-3">
//               <button
//                 onClick={() => setStep('info')}
//                 disabled={loading}
//                 className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
//               >
//                 Back
//               </button>
//               <button
//                 onClick={handleSubmit}
//                 disabled={loading}
//                 className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//               >
//                 {loading ? (
//                   'Creating...'
//                 ) : (
//                   <>
//                     <UserPlus className="w-5 h-5" />
//                     Create Account
//                   </>
//                 )}
//               </button>
//             </div>
//           </>
//         ) : (
//           <>
//             <div className="text-center mb-8">
//               <h2 className="text-2xl text-gray-900 mb-2">Choose Your Role</h2>
//               <p className="text-gray-600">How would you like to use EventHub?</p>
//             </div>

//             <div className="space-y-4 mb-6">
//               <button
//                 onClick={() => setRole('participant')}
//                 className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
//                   role === 'participant'
//                     ? 'border-blue-600 bg-blue-50'
//                     : 'border-gray-300 hover:border-blue-300'
//                 }`}
//               >
//                 <div className="flex items-start gap-4">
//                   <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
//                     role === 'participant' ? 'bg-blue-100' : 'bg-gray-100'
//                   }`}>
//                     <Users className={`w-6 h-6 ${
//                       role === 'participant' ? 'text-blue-600' : 'text-gray-600'
//                     }`} />
//                   </div>
//                   <div>
//                     <div className="text-lg text-gray-900 mb-1">Join as Participant</div>
//                     <div className="text-sm text-gray-600">
//                       Discover and register for technology and academic events in your area
//                     </div>
//                   </div>
//                 </div>
//               </button>

//               <button
//                 onClick={() => setRole('event_maker')}
//                 className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
//                   role === 'event_maker'
//                     ? 'border-indigo-600 bg-indigo-50'
//                     : 'border-gray-300 hover:border-indigo-300'
//                 }`}
//               >
//                 <div className="flex items-start gap-4">
//                   <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
//                     role === 'event_maker' ? 'bg-indigo-100' : 'bg-gray-100'
//                   }`}>
//                     <Calendar className={`w-6 h-6 ${
//                       role === 'event_maker' ? 'text-indigo-600' : 'text-gray-600'
//                     }`} />
//                   </div>
//                   <div>
//                     <div className="text-lg text-gray-900 mb-1">Join as Event Maker</div>
//                     <div className="text-sm text-gray-600">
//                       Create, manage, and promote your technology and academic events
//                     </div>
//                   </div>
//                 </div>
//               </button>
//             </div>

//             {error && (
//               <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
//                 {error}
//               </div>
//             )}

//             <div className="flex gap-3">
//               <button
//                 onClick={() => setStep('info')}
//                 disabled={loading}
//                 className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
//               >
//                 Back
//               </button>
//               <button
//                 onClick={handleSubmit}
//                 disabled={loading}
//                 className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//               >
//                 {loading ? (
//                   'Creating...'
//                 ) : (
//                   <>
//                     <UserPlus className="w-5 h-5" />
//                     Create Account
//                   </>
//                 )}
//               </button>
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }
import React, { useState } from 'react';
import { X, UserPlus, Calendar, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SignUpDialogProps {
  onClose: () => void;
}

export function SignUpDialog({ onClose }: SignUpDialogProps) {
  const [step, setStep] = useState<'info' | 'role' | 'google-role'>('info');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'event_maker' | 'participant'>('participant');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signUp, signInWithGoogle } = useAuth();

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate inputs
    if (!email || !password || !name) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    // Move to role selection
    setStep('role');
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      await signUp(email, password, name, role);
      onClose();
    } catch (err: any) {
      // Handle specific error codes
      if (err.message?.includes('already registered') || err.message?.includes('already exists')) {
        setError('This email is already registered. Please sign in instead or use a different email.');
      } else {
        setError(err.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  // Google Sign-In: First select role, then authenticate
  const handleGoogleSignInClick = () => {
    setStep('google-role');
  };

  const handleGoogleSignInWithRole = async () => {
    setError('');
    setLoading(true);

    try {
      // Store the selected role in localStorage to retrieve after OAuth redirect
      localStorage.setItem('pending_google_role', role);
      
      // Initiate Google OAuth
      await signInWithGoogle();
      // Note: User will be redirected, so onClose() happens after redirect
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {step === 'info' ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-2xl text-gray-900 mb-2">Create Account</h2>
              <p className="text-gray-600">Join our community of event organizers and participants</p>
            </div>

            <form onSubmit={handleContinue} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <p className="text-sm text-gray-500 mt-1">At least 6 characters</p>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Continue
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

              {/* Google Sign Up - Now goes to role selection first */}
              <button
                type="button"
                onClick={handleGoogleSignInClick}
                disabled={loading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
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
                <span className="text-gray-700">Sign up with Google</span>
              </button>
            </form>
          </>
        ) : step === 'role' ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-2xl text-gray-900 mb-2">Choose Your Role</h2>
              <p className="text-gray-600">How would you like to use EventHub?</p>
            </div>

            <div className="space-y-4 mb-6">
              <button
                onClick={() => setRole('participant')}
                className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
                  role === 'participant'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    role === 'participant' ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    <Users className={`w-6 h-6 ${
                      role === 'participant' ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div>
                    <div className="text-lg text-gray-900 mb-1">Join as Participant</div>
                    <div className="text-sm text-gray-600">
                      Discover and register for technology and academic events in your area
                    </div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setRole('event_maker')}
                className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
                  role === 'event_maker'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-300 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    role === 'event_maker' ? 'bg-indigo-100' : 'bg-gray-100'
                  }`}>
                    <Calendar className={`w-6 h-6 ${
                      role === 'event_maker' ? 'text-indigo-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div>
                    <div className="text-lg text-gray-900 mb-1">Join as Event Maker</div>
                    <div className="text-sm text-gray-600">
                      Create, manage, and promote your technology and academic events
                    </div>
                  </div>
                </div>
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep('info')}
                disabled={loading}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Creating...'
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Create Account
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          // Google OAuth Role Selection
          <>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" viewBox="0 0 24 24">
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
              </div>
              <h2 className="text-2xl text-gray-900 mb-2">Choose Your Role</h2>
              <p className="text-gray-600">Before signing in with Google, select how you'll use EventHub</p>
            </div>

            <div className="space-y-4 mb-6">
              <button
                onClick={() => setRole('participant')}
                className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
                  role === 'participant'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    role === 'participant' ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    <Users className={`w-6 h-6 ${
                      role === 'participant' ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div>
                    <div className="text-lg text-gray-900 mb-1">Join as Participant</div>
                    <div className="text-sm text-gray-600">
                      Discover and register for technology and academic events in your area
                    </div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setRole('event_maker')}
                className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
                  role === 'event_maker'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-300 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    role === 'event_maker' ? 'bg-indigo-100' : 'bg-gray-100'
                  }`}>
                    <Calendar className={`w-6 h-6 ${
                      role === 'event_maker' ? 'text-indigo-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div>
                    <div className="text-lg text-gray-900 mb-1">Join as Event Maker</div>
                    <div className="text-sm text-gray-600">
                      Create, manage, and promote your technology and academic events
                    </div>
                  </div>
                </div>
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep('info')}
                disabled={loading}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Back
              </button>
              <button
                onClick={handleGoogleSignInWithRole}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Connecting...'
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="white" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}