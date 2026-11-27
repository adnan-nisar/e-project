import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import InputField from '../../components/forms/InputField';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

export const ExhibitorSettings = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updateProfile({ name, email });
      toast.success('Account preferences updated!');
    } catch {
      toast.error('Failed to update.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight">Exhibitor Account Settings</h2>
        <p className="text-xs text-gray-400">Manage account owner details and security</p>
      </div>

      <div className="p-8 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
        <form onSubmit={handleSave} className="space-y-5">
          <InputField
            label="Representative Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <InputField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <InputField
            label="Change Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="Leave empty to keep existing password"
          />

          <div className="pt-4 border-t border-white/10">
            <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
              Update Account
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExhibitorSettings;
