import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  serverAvailable: boolean | null;
  retryServerConnection: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string, role: 'event_maker' | 'participant') => Promise<void>;
  signInWithGoogle: (role?: 'event_maker' | 'participant') => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const [serverAvailable, setServerAvailable] = useState<boolean | null>(null);

  const supabase = createClient();

  useEffect(() => {
    console.clear(); // Clear console for better readability
    console.log('%c🚀 EventHub Starting...', 'font-size: 16px; font-weight: bold; color: #2563eb;');
    console.log('');
    
    // Test server connectivity on startup
    testServerConnection();
    checkUser();

    // Listen for auth state changes (token refresh, sign in/out)
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        console.log('Token updated, refreshing access token');
        if (session?.access_token) {
          setAccessToken(session.access_token);
          await fetchUserProfile(session.access_token);
        }
      } else if (event === 'SIGNED_OUT') {
        console.log('User signed out');
        setAccessToken(null);
        setUser(null);
      }
    });

    // Cleanup listener on unmount
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const testServerConnection = async () => {
    try {
      console.log('');
      console.log('='.repeat(60));
      console.log('🔍 TESTING SERVER CONNECTION...');
      console.log('='.repeat(60));
      const startTime = Date.now();
      
      // Add timeout to health check - 10 seconds should be enough
      const controller = new AbortController();
      const HEALTH_CHECK_TIMEOUT = 10000; // 10 seconds
      const timeoutId = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT);
      
      // Add timestamp to prevent caching
      const timestamp = Date.now();
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/health?t=${timestamp}`,
        { 
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          },
          signal: controller.signal,
        }
      );
      
      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        setServerAvailable(true);
        console.log('');
        console.log('✅ SUCCESS! Server is running');
        console.log(`   Response time: ${responseTime}ms`);
        console.log(`   Status: ${data.status}`);
        console.log(`   Message: ${data.message}`);
        console.log('='.repeat(60));
        console.log('');
        
        // Adjust warning threshold - cold starts can take 3-6 seconds
        if (responseTime > 6000) {
          console.warn(`⚠️ WARNING: Server responded very slowly (${responseTime}ms)`);
          console.warn('   This may indicate performance issues with the Edge Function');
          console.warn('   Consider checking Supabase Edge Function logs for errors');
        } else if (responseTime > 3000) {
          console.log(`ℹ️ Note: Server took ${responseTime}ms to respond`);
          console.log('   This is likely a cold start (normal for serverless functions)');
          console.log('   Subsequent requests should be much faster');
        }
      } else {
        setServerAvailable(false);
        console.error('');
        console.error('❌ FAILED: Server returned error status', response.status);
        console.error('='.repeat(60));
      }
    } catch (error: any) {
      setServerAvailable(false);
      console.error('');
      console.error('❌ FAILED: Cannot reach server');
      
      if (error.name === 'AbortError') {
        console.error(`   Reason: Timeout after 10 seconds`);
      } else {
        console.error(`   Reason: ${error.message}`);
      }
      
      console.error('');
      console.error('🚨 CRITICAL ISSUE: EventHub Server Not Responding');
      console.error('='.repeat(60));
      console.error('');
      console.error('📋 DEPLOYMENT REQUIRED:');
      console.error('');
      console.error('   1. Open: https://supabase.com/dashboard');
      console.error('   2. Select your EventHub project');
      console.error('   3. Go to: Edge Functions');
      console.error('   4. Find function: "server" or "make-server-a3c77138"');
      console.error('   5. Click: Deploy');
      console.error('   6. Wait for deployment to complete');
      console.error('   7. Return here and click Retry');
      console.error('');
      console.error('='.repeat(60));
      console.error('');
    }
  };

  const checkUser = async () => {
    try {
      console.log('Checking user session...');
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.access_token) {
        console.log('Session found, setting access token');
        console.log('Token preview:', session.access_token.substring(0, 20) + '...');
        console.log('Token expires at:', new Date(session.expires_at! * 1000).toISOString());
        setAccessToken(session.access_token);
        await fetchUserProfile(session.access_token);
      } else {
        console.log('No active session found');
      }
    } catch (error) {
      console.error('Error checking user session:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async (token: string, retryCount = 0) => {
    const maxRetries = 3;
    const retryDelay = 1000; // 1 second
    
    let controller: AbortController | null = null;
    let timeoutId: NodeJS.Timeout | null = null;
    
    // Validate token before making request
    if (!token || token === 'undefined' || token === 'null') {
      console.error('Invalid token provided to fetchUserProfile');
      return;
    }
    
    // Skip if server is known to be unavailable
    if (serverAvailable === false && retryCount === 0) {
      console.error('⚠️ Skipping profile fetch - server is not available');
      console.error('   Please deploy the Supabase Edge Function first');
      return;
    }
    
    // Prevent concurrent profile fetches
    if (isFetchingProfile) {
      console.log('Profile fetch already in progress, skipping duplicate request');
      return;
    }
    
    setIsFetchingProfile(true);
    
    try {
      console.log(`Fetching user profile (attempt ${retryCount + 1}/${maxRetries + 1})...`);
      console.log(`Endpoint: https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/me`);
      
      // Add timeout to the fetch request
      controller = new AbortController();
      const TIMEOUT_MS = 30000; // 30 second timeout
      
      timeoutId = setTimeout(() => {
        console.warn(`⏰ Profile fetch timeout after ${TIMEOUT_MS / 1000} seconds`);
        controller?.abort();
      }, TIMEOUT_MS);
      
      console.log(`⏱️ Starting profile fetch with ${TIMEOUT_MS / 1000}s timeout...`);
      const fetchStartTime = Date.now();
      
      // Add timestamp to prevent caching
      const timestamp = Date.now();
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/me?t=${timestamp}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          },
          signal: controller.signal,
        }
      );
      
      const fetchTime = Date.now() - fetchStartTime;
      console.log(`✅ Profile fetch completed in ${fetchTime}ms`);
      
      // Clear timeout once we get a response
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      console.log('User profile response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('User profile fetched successfully:', data.user);
        setUser(data.user);
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch user profile:', errorData);
        
        // If unauthorized, clear the session
        if (response.status === 401) {
          console.log('Token invalid, clearing session');
          setAccessToken(null);
          setUser(null);
        }
      }
    } catch (error: any) {
      // Clear timeout on error
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      // Handle abort errors differently (timeout)
      if (error.name === 'AbortError') {
        console.error('❌ Profile fetch timed out after 30 seconds');
        console.error('');
        console.error('🚨 CRITICAL SERVER ISSUE DETECTED:');
        console.error('   The Supabase Edge Function is NOT responding.');
        console.error('');
        console.error('📋 IMMEDIATE ACTION REQUIRED:');
        console.error('   1. Open Supabase Dashboard: https://supabase.com/dashboard');
        console.error('   2. Navigate to: Edge Functions');
        console.error('   3. Find function: "server" or "make-server-a3c77138"');
        console.error('   4. Click "Deploy" to redeploy the function');
        console.error('   5. View "Logs" tab to check for errors');
        console.error('');
        console.error('🔍 Common Causes:');
        console.error('   • Edge Function not deployed yet');
        console.error('   • Cold start taking too long');
        console.error('   • Missing environment variables');
        console.error('   • Server code has infinite loop or hang');
        console.error('   • Database connection issue');
        console.error('');
        console.error('⚠️ The app cannot function without the server running.');
        
        // Don't retry - it won't help if server is down
        if (retryCount === 0) {
          console.log('Attempting one retry in 5 seconds...');
          setIsFetchingProfile(false);
          await new Promise(resolve => setTimeout(resolve, 5000));
          return fetchUserProfile(token, retryCount + 1);
        }
      } else {
        console.error('❌ Network error fetching user profile:', error);
        console.error('Error type:', error.name);
        console.error('Error message:', error.message);
        
        // Only retry once on network errors
        if (retryCount === 0) {
          console.log('Network error detected. Retrying in 3 seconds...');
          setIsFetchingProfile(false);
          await new Promise(resolve => setTimeout(resolve, 3000));
          return fetchUserProfile(token, retryCount + 1);
        } else {
          console.error('');
          console.error('🚨 NETWORK ERROR - Server Unreachable:');
          console.error('   The server endpoint cannot be reached.');
          console.error('');
          console.error('📋 Troubleshooting Steps:');
          console.error('   1. Check your internet connection');
          console.error('   2. Verify Supabase Edge Function is deployed');
          console.error('   3. Check Supabase Dashboard for function status');
          console.error('   4. Review Edge Function logs for errors');
          console.error('   5. Ensure CORS is properly configured');
          console.error('');
        }
      }
    } finally {
      // Only clear the flag if we're not retrying
      setIsFetchingProfile(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (data.session?.access_token) {
      setAccessToken(data.session.access_token);
      await fetchUserProfile(data.session.access_token);
    }
  };

  const signUp = async (email: string, password: string, name: string, role: 'event_maker' | 'participant') => {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/signup`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, name, role }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Sign up failed');
    }

    // Sign in after successful signup
    await signIn(email, password);
  };

  const signInWithGoogle = async (role?: 'event_maker' | 'participant') => {
    try {
      console.log('🔵 Initiating Google OAuth sign-in...');
      console.log('🔵 Current URL:', window.location.origin);
      console.log('🔵 Supabase Project ID:', projectId);
      console.log('🔵 Expected redirect:', `https://${projectId}.supabase.co/auth/v1/callback`);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        console.error('❌ Google OAuth error:', error);
        console.error('❌ Error message:', error.message);
        console.error('❌ Error status:', error.status);
        throw error;
      }
      
      console.log('✅ OAuth redirect initiated successfully');
      console.log('✅ OAuth data:', data);
    } catch (error: any) {
      console.error('❌ Failed to initiate Google sign-in:', error);
      console.error('❌ Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAccessToken(null);
  };

  const refreshUser = async () => {
    try {
      console.log('Refreshing user session...');
      // Force refresh the session to get a new token
      const { data: { session }, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error('Error refreshing session:', error);
        // If refresh fails, try to get existing session
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        if (existingSession?.access_token) {
          setAccessToken(existingSession.access_token);
          await fetchUserProfile(existingSession.access_token);
        }
        return;
      }
      
      if (session?.access_token) {
        console.log('Session refreshed successfully');
        setAccessToken(session.access_token);
        await fetchUserProfile(session.access_token);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const retryServerConnection = async () => {
    console.log('🔄 Retrying server connection...');
    setServerAvailable(null); // Reset status
    await testServerConnection();
    
    // If server is now available and we have a token, fetch the profile
    if (serverAvailable && accessToken) {
      await fetchUserProfile(accessToken);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      accessToken, 
      loading, 
      serverAvailable, 
      retryServerConnection,
      signIn, 
      signUp, 
      signInWithGoogle,
      signOut, 
      refreshUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}