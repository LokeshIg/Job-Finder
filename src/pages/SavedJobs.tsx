import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { SavedJob, Job, Employer } from '../types';
import { MapPin, DollarSign, Briefcase, Trash2 } from 'lucide-react';

export function SavedJobs() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [savedJobs, setSavedJobs] = useState<(SavedJob & { job?: Job & { employer?: Employer } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSavedJobs();
    }
  }, [user]);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('saved_jobs')
        .select(`
          *,
          job:jobs(
            *,
            employer:employers(*)
          )
        `)
        .eq('user_id', user?.id)
        .order('saved_at', { ascending: false });

      if (error) throw error;
      setSavedJobs(data || []);
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSavedJob = async (savedJobId: string) => {
    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('id', savedJobId);

      if (error) throw error;
      setSavedJobs(savedJobs.filter(s => s.id !== savedJobId));
    } catch (error: any) {
      alert(error.message || 'Failed to remove saved job');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8">Saved Jobs</h1>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading saved jobs...</p>
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600 text-lg">You haven't saved any jobs yet</p>
            <button
              onClick={() => navigate('/jobs')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Browse Jobs
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {savedJobs.map(saved => saved.job && (
              <div key={saved.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{saved.job.title}</h3>
                    <p className="text-gray-600">{saved.job.employer?.company_name}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteSavedJob(saved.id)}
                    className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-gray-700 mb-4 line-clamp-2">{saved.job.description}</p>

                <div className="grid md:grid-cols-4 gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {saved.job.is_remote ? 'Remote' : saved.job.location}
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="w-4 h-4" />
                    {saved.job.job_type.replace('_', ' ')}
                  </div>
                  {saved.job.salary_min && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      {saved.job.currency} {saved.job.salary_min.toLocaleString()}-{saved.job.salary_max?.toLocaleString()}
                    </div>
                  )}
                  <div className="text-gray-600">
                    {saved.job.experience_level}
                  </div>
                </div>

                <div className="flex gap-2 mb-4">
                  {saved.job.required_skills.slice(0, 3).map(skill => (
                    <span key={skill} className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {skill}
                    </span>
                  ))}
                  {saved.job.required_skills.length > 3 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                      +{saved.job.required_skills.length - 3} more
                    </span>
                  )}
                </div>

                <button
                  onClick={() => navigate(`/job/${saved.job.id}`)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
