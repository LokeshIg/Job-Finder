export interface UserProfile {
  id: string;
  email: string;
  role: 'job_seeker' | 'employer' | 'admin';
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  location: string | null;
  headline: string | null;
  bio: string | null;
  profile_photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Employer {
  id: string;
  user_id: string;
  company_name: string;
  company_logo_url: string | null;
  company_website: string | null;
  industry: string | null;
  company_size: string | null;
  about_company: string | null;
  headquarters_location: string | null;
  founded_year: number | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  employer_id: string;
  title: string;
  description: string;
  required_skills: string[];
  experience_level: 'fresher' | 'junior' | 'mid' | 'senior';
  experience_years_min: number | null;
  experience_years_max: number | null;
  job_type: 'full_time' | 'part_time' | 'contract' | 'internship';
  location: string;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  posted_date: string;
  closing_date: string | null;
  is_active: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  user_id: string;
  resume_id: string;
  status: 'applied' | 'viewed' | 'shortlisted' | 'rejected' | 'accepted';
  cover_letter: string | null;
  applied_date: string;
  updated_date: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  is_default: boolean;
  uploaded_at: string;
}

export interface SavedJob {
  id: string;
  user_id: string;
  job_id: string;
  saved_at: string;
}
