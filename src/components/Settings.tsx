import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDialogContext } from '../contexts/DialogContext';
import { User, Mail, Briefcase, Upload, Camera, CheckCircle, RefreshCw, Trash2 } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { createClient } from '@supabase/supabase-js';

interface SettingsProps {
  onNavigateToDashboard?: () => void;
}

export function Settings(): React.ReactElement {
  const { user, accessToken, refreshUser, logout } = useAuth();
  const { alert, confirm, prompt } = useDialogContext();
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      await alert('Please select an image file', 'Invalid File Type', 'error');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      await alert('Image size must be less than 5MB', 'File Too Large', 'error');
      return;
    }

    setUploading(true);
    setUploadSuccess(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/profile/upload-image`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to upload image');
      }

      const data = await response.json();
      console.log('Image uploaded successfully:', data);

      // Refresh user profile to get updated image
      await refreshUser();
      
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (error) {
      console.error('Image upload error:', error);
      await alert(error instanceof Error ? error.message : 'Failed to upload image', 'Upload Failed', 'error');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleRefreshProfile = async () => {
    setRefreshing(true);
    try {
      await refreshUser();
      await alert('Profile refreshed successfully!', 'Success', 'success');
    } catch (error) {
      console.error('Error refreshing profile:', error);
      await alert('Failed to refresh profile', 'Error', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmMessage = 'Are you sure you want to delete your account? This action cannot be undone and will permanently delete:\n\n- Your profile information\n- All events you created (if Event Maker)\n- All your event registrations (if Participant)\n- All associated data\n\nType "DELETE" to confirm:';
    
    const confirmation = await prompt(confirmMessage, 'Delete Account', 'Type DELETE');
    
    if (confirmation !== 'DELETE') {
      if (confirmation !== null) {
        await alert('Account deletion cancelled. You must type "DELETE" exactly to confirm.', 'Cancelled', 'warning');
      }
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/delete-account`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete account');
      }

      await alert('Your account has been successfully deleted.', 'Account Deleted', 'success');
      
      // Sign out the user from Supabase Auth
      const supabase = createClient(
        `https://${projectId}.supabase.co`,
        publicAnonKey
      );
      await supabase.auth.signOut();
      
      // Log out from the application
      logout();
    } catch (error) {
      console.error('Account deletion error:', error);
      await alert(error instanceof Error ? error.message : 'Failed to delete account', 'Deletion Failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your account settings and preferences</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 max-w-2xl">
        <h2 className="text-lg text-gray-900 mb-6">Profile Information</h2>
        
        <div className="space-y-6">
          {/* Profile Image */}
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-600 mb-3">
              <Camera className="w-4 h-4" />
              Profile Image
            </label>
            <div className="flex items-center gap-4">
              {/* Current Profile Image */}
              <div className="relative">
                {user?.profile_image_url ? (
                  <img
                    src={user.profile_image_url}
                    alt={user.name}
                    className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center border-2 border-gray-200">
                    <span className="text-white text-3xl">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                {uploadSuccess && (
                  <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>

              {/* Upload Button */}
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={handleUploadClick}
                  disabled={uploading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Uploading...' : 'Upload New Image'}
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  Recommended: Square image, max 5MB (JPG, PNG, GIF)
                </p>
                {user?.role === 'event_maker' && (
                  <p className="text-xs text-blue-600 mt-1">
                    This image will be visible to participants on your events
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <User className="w-4 h-4" />
              Name
            </label>
            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
              {user?.name}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <Mail className="w-4 h-4" />
              Email
            </label>
            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
              {user?.email}
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <Briefcase className="w-4 h-4" />
              Role
            </label>
            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
              {user?.role === 'event_maker' ? 'Event Maker' : 'Participant'}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">
            To update your name, email, or role, please contact support.
          </p>
        </div>

        {/* Account Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-gray-900 mb-4">Account Actions</h3>
          <div className="flex flex-wrap gap-3">
            {/* Refresh Profile Button */}
            <button
              onClick={handleRefreshProfile}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Reload Profile'}
            </button>

            {/* Delete Account Button */}
            <button
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              {deleting ? 'Deleting...' : 'Delete Account'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            <strong>Reload Profile:</strong> Refresh your profile data from the server.<br />
            <strong>Delete Account:</strong> Permanently delete your account and all associated data.
          </p>
        </div>
      </div>
    </div>
  );
}
