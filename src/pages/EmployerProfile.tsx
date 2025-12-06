import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Employer } from '../types';
import { Edit2 } from 'lucide-react';

export function EmployerProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employer, setEmployer] = useState<Employer | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    industry: '',
    company_size: '',
    about_company: '',
    headquarters_location: '',
    company_website: '',
    founded_year: '',
  });

  useEffect(() => {
    if (user) {
      fetchEmployer();
    }
  }, [user]);

  const fetchEmployer = async () => {
    try {
      const { data, error } = await supabase
        .from('employers')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setEmployer(data);
        setFormData({
          company_name: data.company_name || '',
          industry: data.industry || '',
          company_size: data.company_size || '',
          about_company: data.about_company || '',
          headquarters_location: data.headquarters_location || '',
          company_website: data.company_website || '',
          founded_year: data.founded_year?.toString() || '',
        });
      } else {
        const { data: newEmployer } = await supabase
          .from('employers')
          .insert({ user_id: user?.id, company_name: '' })
          .select()
          .maybeSingle();

        setEmployer(newEmployer);
      }
    } catch (error) {
      console.error('Error fetching employer:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!employer) return;

    try {
      const { error } = await supabase
        .from('employers')
        .update({
          ...formData,
          founded_year: formData.founded_year ? parseInt(formData.founded_year) : null,
        })
        .eq('id', employer.id);

      if (error) throw error;
      await fetchEmployer();
      setEditing(false);
      alert('Profile updated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to update profile');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Company Profile</h1>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateProfile();
              }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
                <input
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="e.g., Technology, Healthcare"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Size</label>
                  <select
                    value={formData.company_size}
                    onChange={(e) => setFormData({ ...formData, company_size: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select size</option>
                    <option value="1-50">1-50</option>
                    <option value="51-200">51-200</option>
                    <option value="201-500">201-500</option>
                    <option value="501-1000">501-1000</option>
                    <option value="1000+">1000+</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Headquarters Location</label>
                  <input
                    type="text"
                    value={formData.headquarters_location}
                    onChange={(e) => setFormData({ ...formData, headquarters_location: e.target.value })}
                    placeholder="e.g., San Francisco, CA"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Founded Year</label>
                  <input
                    type="number"
                    value={formData.founded_year}
                    onChange={(e) => setFormData({ ...formData, founded_year: e.target.value })}
                    placeholder="2020"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Website</label>
                <input
                  type="url"
                  value={formData.company_website}
                  onChange={(e) => setFormData({ ...formData, company_website: e.target.value })}
                  placeholder="https://example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">About Company</label>
                <textarea
                  value={formData.about_company}
                  onChange={(e) => setFormData({ ...formData, about_company: e.target.value })}
                  placeholder="Tell us about your company..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={6}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Save Profile
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-sm text-gray-600 mb-2">Company Name</p>
                <p className="text-2xl font-bold">{employer?.company_name || '-'}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Industry</p>
                  <p className="text-lg font-semibold">{employer?.industry || '-'}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">Company Size</p>
                  <p className="text-lg font-semibold">{employer?.company_size || '-'}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">Headquarters</p>
                  <p className="text-lg font-semibold">{employer?.headquarters_location || '-'}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">Founded Year</p>
                  <p className="text-lg font-semibold">{employer?.founded_year || '-'}</p>
                </div>
              </div>

              {employer?.company_website && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Website</p>
                  <a
                    href={employer.company_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {employer.company_website}
                  </a>
                </div>
              )}

              <div>
                <p className="text-sm text-gray-600 mb-2">About Company</p>
                <p className="text-gray-700 whitespace-pre-wrap">{employer?.about_company || '-'}</p>
              </div>
            </div>
          )}
        </div>

        {employer && (
          <div className="mt-8">
            <button
              onClick={() => navigate('/employer-dashboard')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
