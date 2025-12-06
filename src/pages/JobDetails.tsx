import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Job, Employer, Resume } from '../types';
import { useAuth } from '../context/AuthContext';
import { MapPin, DollarSign, Briefcase, Calendar, Heart } from 'lucide-react';

export function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<(Job & { employer?: Employer }) | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  useEffect(() => {
    if (user) {
      fetchResumes();
      checkIfApplied();
      checkIfSaved();
    }
  }, [user]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          employer:employers(*)
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      setJob(data);
    } catch (error) {
      console.error('Error fetching job:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', user?.id)
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      setResumes(data || []);
      if (data && data.length > 0) {
        setSelectedResume(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching resumes:', error);
    }
  };

  const checkIfApplied = async () => {
    try {
      const { data } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', id)
        .eq('user_id', user?.id)
        .maybeSingle();

      setApplied(!!data);
    } catch (error) {
      console.error('Error checking application:', error);
    }
  };

  const checkIfSaved = async () => {
    try {
      const { data } = await supabase
        .from('saved_jobs')
        .select('id')
        .eq('job_id', id)
        .eq('user_id', user?.id)
        .maybeSingle();

      setIsSaved(!!data);
    } catch (error) {
      console.error('Error checking saved job:', error);
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!selectedResume) {
      alert('Please select a resume');
      return;
    }

    try {
      setApplying(true);
      const { error } = await supabase
        .from('applications')
        .insert({
          job_id: id,
          user_id: user.id,
          resume_id: selectedResume,
          cover_letter: coverLetter,
        });

      if (error) throw error;
      setApplied(true);
      alert('Application submitted successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleSaveJob = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('job_id', id)
          .eq('user_id', user.id);

        if (!error) setIsSaved(false);
      } else {
        const { error } = await supabase
          .from('saved_jobs')
          .insert({ job_id: id, user_id: user.id });

        if (!error) setIsSaved(true);
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <p className="text-gray-600">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <p className="text-gray-600">Job not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{job.title}</h1>
              <p className="text-xl text-gray-600">{job.employer?.company_name}</p>
            </div>
            <button
              onClick={handleSaveJob}
              className={`p-2 rounded-full transition-colors ${
                isSaved
                  ? 'bg-red-100 text-red-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Heart className={`w-6 h-6 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="grid md:grid-cols-4 gap-4 mb-8 text-sm">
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
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              Posted {new Date(job.posted_date).toLocaleDateString()}
            </div>
          </div>

          <hr className="mb-8" />

          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-4">Job Description</h2>
              <div className="prose prose-sm max-w-none mb-8">
                <p className="whitespace-pre-wrap text-gray-700">{job.description}</p>
              </div>

              {job.required_skills.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.required_skills.map(skill => (
                      <span key={skill} className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-1">
              {user?.role === 'job_seeker' && !applied ? (
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <h3 className="text-lg font-bold mb-4">Apply Now</h3>

                  {resumes.length > 0 ? (
                    <>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Select Resume
                        </label>
                        <select
                          value={selectedResume}
                          onChange={(e) => setSelectedResume(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {resumes.map(resume => (
                            <option key={resume.id} value={resume.id}>
                              {resume.file_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cover Letter (Optional)
                        </label>
                        <textarea
                          value={coverLetter}
                          onChange={(e) => setCoverLetter(e.target.value)}
                          placeholder="Write a short cover letter..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={4}
                        />
                      </div>

                      <button
                        onClick={handleApply}
                        disabled={applying}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                      >
                        {applying ? 'Applying...' : 'Apply Now'}
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-600 mb-4">You need to upload a resume first.</p>
                      <button
                        onClick={() => navigate('/job-seeker-profile')}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Upload Resume
                      </button>
                    </>
                  )}
                </div>
              ) : applied ? (
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <p className="text-green-800 font-semibold">You have already applied for this job</p>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <p className="text-gray-600">Sign in as a job seeker to apply</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
