import React, { useState, useEffect, useRef } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { db, isFirestoreQuotaExhausted, isQuotaError, markFirestoreQuotaExhausted } from '../../services/firebase';
import { cleanForFirestore } from '../../services/firestoreSync';
import { clientHashPassword } from '../../services/clientStorageApi';
import { logAuditEvent } from '../../services/auditLogger';
import { getUserInitials, compressImageToDataUrl } from '../../utils/profileUtils';
import {
  UserCog,
  ArrowLeft,
  Camera,
  Trash2,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface ProfileEditViewProps {
  onBack: () => void;
}

export const ProfileEditView: React.FC<ProfileEditViewProps> = ({ onBack }) => {
  const { user, lang, t, updateCurrentUserProfile, fetchWithAuth } = useAuth();
  const isMl = lang === 'ml';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photoUrl, setPhotoUrl] = useState<string>(user?.photoUrl || '');
  const [phone, setPhone] = useState<string>(user?.phone || '');
  const [address, setAddress] = useState<string>(user?.address || '');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const [loadingPhoto, setLoadingPhoto] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync latest profile fields from Firestore on mount when available
  useEffect(() => {
    if (!user?.id || isFirestoreQuotaExhausted()) return;
    let active = true;

    const primaryCollection =
      user.role === 'teacher' ? 'teachers' : user.role === 'parent' ? 'parents' : 'users';

    const loadLatest = async () => {
      try {
        const snap = await getDoc(doc(db, primaryCollection, user.id));
        if (!active || !snap.exists()) return;
        const data = snap.data() as Record<string, any>;
        if (typeof data.photoUrl === 'string') setPhotoUrl(data.photoUrl);
        if (typeof data.phone === 'string') setPhone(data.phone);
        if (typeof data.address === 'string') setAddress(data.address);
      } catch (err) {
        if (isQuotaError(err)) {
          markFirestoreQuotaExhausted();
        }
        console.warn('Could not refresh profile fields from Firestore:', err);
      }
    };

    loadLatest();
    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  if (!user) return null;

  const displayName = user.nameEn || user.name || user.username || 'User';
  const initials = getUserInitials(displayName);
  const roleLabel =
    user.role === 'admin'
      ? isMl
        ? t.adminRole || 'പ്രിൻസിപ്പൽ'
        : 'Principal'
      : user.role === 'teacher'
      ? isMl
        ? t.teacherRole || 'അധ്യാപകൻ'
        : 'Teacher'
      : isMl
      ? t.parentRole || 'രക്ഷിതാവ്'
      : 'Parent';

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setSuccessMsg(null);

    if (!file.type.startsWith('image/')) {
      setError(isMl ? 'ദയവായി ഒരു സാധുവായ ചിത്ര ഫയൽ തിരഞ്ഞെടുക്കുക.' : 'Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(isMl ? 'ചിത്രത്തിന്റെ വലിപ്പം 10 MB-ൽ താഴെയായിരിക്കണം.' : 'Please select an image smaller than 10 MB.');
      return;
    }

    setLoadingPhoto(true);
    try {
      const compressed = await compressImageToDataUrl(file, 256, 0.8);
      setPhotoUrl(compressed);
    } catch (err: any) {
      setError(err?.message || 'Failed to process selected image.');
    } finally {
      setLoadingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoUrl('');
    setSuccessMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedNewPassword = newPassword.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    // Validate phone number if provided
    if (trimmedPhone) {
      const digitsOnly = trimmedPhone.replace(/\D/g, '');
      const validFormat = /^[+\d\s\-()]+$/.test(trimmedPhone);
      if (!validFormat || digitsOnly.length < 7 || digitsOnly.length > 15) {
        setError(
          isMl
            ? 'ദയവായി സാധുവായ ഒരു ഫോൺ നമ്പർ നൽകുക (7–15 അക്കങ്ങൾ).'
            : 'Please enter a valid contact number (7 to 15 digits).'
        );
        return;
      }
    }

    // Validate password change if either field is filled
    const isChangingPassword = Boolean(trimmedNewPassword || trimmedConfirmPassword);
    if (isChangingPassword) {
      if (trimmedNewPassword.length < 4) {
        setError(
          isMl
            ? 'പുതിയ പാസ്‌വേഡിന് കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം.'
            : 'New password must be at least 4 characters long.'
        );
        return;
      }
      if (trimmedNewPassword !== trimmedConfirmPassword) {
        setError(
          isMl
            ? 'പുതിയ പാസ്‌വേഡും സ്ഥിരീകരണ പാസ്‌വേഡും പൊരുത്തപ്പെടുന്നില്ല.'
            : 'New Password and Confirm New Password do not match.'
        );
        return;
      }
    }

    setSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const profilePayload: Record<string, any> = {
        photoUrl: photoUrl || '',
        phone: trimmedPhone,
        address: trimmedAddress,
        updatedAt: nowIso,
      };

      if (isChangingPassword) {
        profilePayload.plainPassword = trimmedNewPassword;
        profilePayload.passwordHash = clientHashPassword(trimmedNewPassword);
      }

      const cleanedPayload = cleanForFirestore(profilePayload);

      // 1. Save directly to Firebase / Firestore user records
      if (!isFirestoreQuotaExhausted()) {
        try {
          if (user.role === 'teacher') {
            await Promise.all([
              setDoc(doc(db, 'teachers', user.id), cleanedPayload, { merge: true }),
              setDoc(doc(db, 'users', user.id), cleanedPayload, { merge: true }),
            ]);
          } else if (user.role === 'parent') {
            await Promise.all([
              setDoc(doc(db, 'parents', user.id), cleanedPayload, { merge: true }),
              setDoc(doc(db, 'users', user.id), cleanedPayload, { merge: true }),
            ]);
          } else {
            await setDoc(doc(db, 'users', user.id), cleanedPayload, { merge: true });
          }
        } catch (fsErr: any) {
          if (isQuotaError(fsErr)) {
            markFirestoreQuotaExhausted();
          } else {
            console.error('Firestore profile update error:', fsErr);
            throw new Error(fsErr?.message || 'Failed to save profile changes to Firestore.');
          }
        }
      }

      // 2. Sync password to local/API credential store so Principal Portal views stay aligned
      if (isChangingPassword) {
        try {
          if (user.role === 'admin') {
            await fetchWithAuth('/api/auth/profile-credentials', {
              method: 'PUT',
              body: JSON.stringify({ newPassword: trimmedNewPassword }),
            });
          } else {
            await fetchWithAuth(`/api/users/${user.id}/password`, {
              method: 'PUT',
              body: JSON.stringify({ password: trimmedNewPassword }),
            });
          }
        } catch (apiErr) {
          console.warn('Local credential sync notice:', apiErr);
        }
      }

      // 3. Immediately update live React AuthContext & local storage so the side drawer updates instantly
      updateCurrentUserProfile({
        photoUrl: photoUrl || '',
        phone: trimmedPhone,
        address: trimmedAddress,
        updatedAt: nowIso,
        ...(isChangingPassword
          ? {
              plainPassword: trimmedNewPassword,
              passwordHash: clientHashPassword(trimmedNewPassword),
            }
          : {}),
      });

      // 4. Record audit event (best-effort)
      logAuditEvent({
        action: isChangingPassword ? 'PROFILE_AND_PASSWORD_UPDATED' : 'PROFILE_UPDATED',
        details: `${displayName} (${roleLabel}) updated their profile${
          isChangingPassword ? ' and changed their password' : ''
        }.`,
        currentUser: user,
        recordType: 'user',
        recordId: user.id,
      }).catch(() => {});

      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setSuccessMsg(
        isMl ? 'പ്രൊഫൈൽ വിജയകരമായി അപ്‌ഡേറ്റ് ചെയ്തു' : 'Profile updated successfully'
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Standardized Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#047857] text-white border-b-2 border-[#7CC21F] flex items-center justify-center shrink-0 shadow-xs">
              <UserCog className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-serif leading-tight">
                {isMl ? 'പ്രൊഫൈൽ എഡിറ്റ്' : 'Edit Profile'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-snug">
                {isMl
                  ? 'പ്രൊഫൈൽ ഫോട്ടോ, ഫോൺ നമ്പർ, വിലാസം, പാസ്‌വേഡ് എന്നിവ അപ്‌ഡേറ്റ് ചെയ്യുക.'
                  : 'Update your profile photo, contact details, address, and password.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            aria-label={isMl ? 'തിരികെ' : 'Back'}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-xs">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* 1. Profile Photo Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#047857]" />
              <span>{isMl ? 'പ്രൊഫൈൽ ഫോട്ടോ' : 'Profile Photo'}</span>
            </h3>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F7FBF6] text-[#047857] border border-[#7CC21F]/40">
              {roleLabel}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* Circular Avatar Preview */}
            <div className="w-24 h-24 rounded-full bg-[#047857] ring-4 ring-[#7CC21F]/55 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-extrabold text-white tracking-wide select-none">
                  {initials}
                </span>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2.5 min-w-0">
              <div>
                <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
                <p className="text-xs text-slate-500">
                  {isMl
                    ? 'JPG, PNG അല്ലെങ്കിൽ WebP. ഫോട്ടോ ഇല്ലെങ്കിൽ ഇനീഷ്യലുകൾ കാണിക്കും.'
                    : 'JPG, PNG, or WebP. Falls back to your initials avatar when empty.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loadingPhoto}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-bold border-b-2 border-[#7CC21F] focus:outline-none focus:ring-2 focus:ring-[#7CC21F] transition cursor-pointer disabled:opacity-60"
                >
                  {loadingPhoto ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 text-[#d9f4a6]" />
                  )}
                  <span>
                    {photoUrl
                      ? isMl
                        ? 'ഫോട്ടോ മാറ്റുക'
                        : 'Change Photo'
                      : isMl
                      ? 'ഫോട്ടോ അപ്‌ലോഡ്'
                      : 'Upload Photo'}
                  </span>
                </button>

                {photoUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isMl ? 'നീക്കം ചെയ്യുക' : 'Remove Photo'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2 & 3. Contact Number & Address Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#047857]" />
            <span>{isMl ? 'ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ' : 'Contact Details'}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Contact Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isMl ? 'ഫോൺ നമ്പർ' : 'Contact Number'}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-[#047857]/20 rounded-xl bg-[#F7FBF6] focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:border-[#047857] transition"
                />
              </div>
            </div>

            {/* Username (read-only info for clarity) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isMl ? 'ലോഗിൻ ഐഡി' : 'Username / Login ID'}
              </label>
              <input
                type="text"
                value={user.username || ''}
                readOnly
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500 font-mono cursor-not-allowed"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              {isMl ? 'വിലാസം' : 'Address'}
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <textarea
                rows={3}
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder={isMl ? 'നിങ്ങളുടെ പൂർണ്ണ വിലാസം നൽകുക' : 'Enter your full residential address'}
                className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-[#047857]/20 rounded-xl bg-[#F7FBF6] focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:border-[#047857] transition resize-y"
              />
            </div>
          </div>
        </div>

        {/* 4. Change Password Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#047857]" />
              <span>{isMl ? 'പാസ്‌വേഡ് മാറ്റുക' : 'Change Password'}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isMl
                ? 'പാസ്‌വേഡ് മാറ്റേണ്ടതില്ലെങ്കിൽ ഈ കളങ്ങൾ ശൂന്യമായി വിടുക.'
                : 'Leave both fields blank if you do not want to change your password.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* New Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isMl ? 'പുതിയ പാസ്‌വേഡ്' : 'New Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full pl-9 pr-11 py-2.5 text-sm border border-[#047857]/20 rounded-xl bg-[#F7FBF6] focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:border-[#047857] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(prev => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-700 focus:outline-none cursor-pointer transition"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isMl ? 'പുതിയ പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക' : 'Confirm New Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full pl-9 pr-11 py-2.5 text-sm border border-[#047857]/20 rounded-xl bg-[#F7FBF6] focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:border-[#047857] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(prev => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-700 focus:outline-none cursor-pointer transition"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Save Changes Action Bar */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
          >
            {isMl ? 'റദ്ദാക്കുക' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={saving || loadingPhoto}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-sm font-bold shadow-md border-b-2 border-[#7CC21F] focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:ring-offset-1 transition cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#d9f4a6]" />
            ) : (
              <Save className="w-4 h-4 text-[#d9f4a6]" />
            )}
            <span>
              {saving
                ? isMl
                  ? 'സേവ് ചെയ്യുന്നു...'
                  : 'Saving...'
                : isMl
                ? 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക'
                : 'Save Changes'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
