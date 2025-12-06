import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Job, Employer } from '../types';
import { Search, MapPin, DollarSign, Briefcase, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Jobs() {
  const [jobs, setJobs] = useState<(Job & { employer?: Employer })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTitle, setSearchTitle] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedJobType, setSelectedJobType] = useState('');
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
    if (user) fetchSavedJobs();
  }, [user]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('jobs')
        .select(`
          *,
          employer:employers(*)
        `)
        .eq('is_active', true);

      if (searchTitle) {
        query = query.ilike('title', `%${searchTitle}%`);
      }

      if (searchLocation) {
        query = query.ilike('location', `%${searchLocation}%`);
      }

      if (selectedJobType) {
        query = query.eq('job_type', selectedJobType);
      }

      const { data, error } = await query.order('posted_date', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', user?.id);

      if (!error && data) {
        setSavedJobs(data.map(s => s.job_id));
      }
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  };

  const handleSaveJob = async (jobId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (savedJobs.includes(jobId)) {
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('job_id', jobId)
          .eq('user_id', user.id);

        if (!error) {
          setSavedJobs(savedJobs.filter(id => id !== jobId));
        }
      } else {
        const { error } = await supabase
          .from('saved_jobs')
          .insert({ job_id: jobId, user_id: user.id });

        if (!error) {
          setSavedJobs([...savedJobs, jobId]);
        }
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8">Find Jobs</h1>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTitle}
                  onChange={(e) => {
                    setSearchTitle(e.target.value);
                    setTimeout(fetchJobs, 300);
                  }}
                  placeholder="Search job titles..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchLocation}
                  onChange={(e) => {
                    setSearchLocation(e.target.value);
                    setTimeout(fetchJobs, 300);
                  }}
                  placeholder="Search location..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
              <select
                value={selectedJobType}
                onChange={(e) => {
                  setSelectedJobType(e.target.value);
                  setTimeout(fetchJobs, 300);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Types</option>
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchJobs}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No jobs found matching your criteria</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
                    <p className="text-gray-600">{job.employer?.company_name}</p>
                  </div>
                  <button
                    onClick={() => handleSaveJob(job.id)}
                    className={`p-2 rounded-full transition-colors ${
                      savedJobs.includes(job.id)
                        ? 'bg-red-100 text-red-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${savedJobs.includes(job.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>

                <div className="grid md:grid-cols-4 gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {job.is_remote ? 'Remote' : job.location}
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="w-4 h-4" />
                    {job.job_type.replace('_', ' ')}
                  </div>
                  {job.salary_min && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      {job.currency} {job.salary_min.toLocaleString()}-{job.salary_max?.toLocaleString()}
                    </div>
                  )}
                  <div className="text-gray-600">
                    {job.experience_level}
                  </div>
                </div>

                <div className="flex gap-2 mb-4">
                  {job.required_skills.slice(0, 3).map(skill => (
                    <span key={skill} className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {skill}
                    </span>
                  ))}
                  {job.required_skills.length > 3 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                      +{job.required_skills.length - 3} more
                    </span>
                  )}
                </div>

                <button
                  onClick={() => navigate(`/job/${job.id}`)}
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
