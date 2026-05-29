import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';
import { useSettings } from '../../context/SettingsContext';

const ManageSettings = () => {
  const { settings, fetchSettings } = useSettings();
  const [formData, setFormData] = useState({
    app_name: '',
    tab_title: '',
    app_logo_url: '',
    app_favicon_url: '',
    theme_primary_color: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        app_name: settings.app_name || '',
        tab_title: settings.tab_title || '',
        app_logo_url: settings.app_logo_url || '',
        app_favicon_url: settings.app_favicon_url || '',
        theme_primary_color: settings.theme_primary_color || ''
      });
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', formData);
      await fetchSettings();
      toast.success('Settings updated globally!');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (e.g. max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-8 relative z-10 h-full">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">Global Settings</h1>
          <p className="text-gray-400 mt-1 font-light">Customize the application branding.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#161b22]/70 backdrop-blur-xl p-8 rounded-3xl border border-gray-700 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Application Name</label>
                <input
                  type="text"
                  value={formData.app_name}
                  onChange={e => setFormData({...formData, app_name: e.target.value})}
                  className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Browser Tab Title (Optional)</label>
                <input
                  type="text"
                  value={formData.tab_title}
                  onChange={e => setFormData({...formData, tab_title: e.target.value})}
                  className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all"
                  placeholder="Defaults to App Name"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Logo Image (Optional)</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload(e, 'app_logo_url')}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-cyan-500 file:text-black hover:file:bg-cyan-400 cursor-pointer"
                  />
                  {formData.app_logo_url && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({...prev, app_logo_url: ''}))}
                      className="text-red-400 text-xs hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {formData.app_logo_url && (
                  <div className="mt-4 p-4 bg-black/30 rounded-xl border border-gray-700 inline-block w-full">
                    <p className="text-xs text-gray-500 mb-2">Logo Preview:</p>
                    <img src={formData.app_logo_url} alt="Logo Preview" className="h-12 object-contain" onError={(e) => e.target.style.display='none'} />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Favicon Image (Optional)</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload(e, 'app_favicon_url')}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-cyan-500 file:text-black hover:file:bg-cyan-400 cursor-pointer"
                  />
                  {formData.app_favicon_url && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({...prev, app_favicon_url: ''}))}
                      className="text-red-400 text-xs hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {formData.app_favicon_url && (
                  <div className="mt-4 p-4 bg-black/30 rounded-xl border border-gray-700 inline-block w-full">
                    <p className="text-xs text-gray-500 mb-2">Favicon Preview:</p>
                    <img src={formData.app_favicon_url} alt="Favicon Preview" className="h-8 w-8 object-contain" onError={(e) => e.target.style.display='none'} />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Theme Primary Color (Tailwind Class)</label>
              <input
                type="text"
                value={formData.theme_primary_color}
                onChange={e => setFormData({...formData, theme_primary_color: e.target.value})}
                className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-all"
                placeholder="cyan-400"
              />
            </div>

            <div className="pt-4">
              <button disabled={saving} type="submit" className="px-6 py-3 bg-cyan-500 text-black rounded-xl font-bold hover:bg-cyan-400 flex items-center shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] transition-all clickable">
                {saving ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div> : <Save size={18} className="mr-2" />}
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManageSettings;
