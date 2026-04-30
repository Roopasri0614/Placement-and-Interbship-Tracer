import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { applyJob, getApplications } from '../lib/api';
import { useAuth } from './AuthContext';

export type ApplicationStatus =
  | 'Applied'
  | 'Pending'
  | 'Eligible'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export type AppliedJob = {
  _id?: string;
  id?: number;
  jobId: string | number;
  company: string;
  role: string;
  location: string;
  type: 'Internship' | 'Full Time';
  mode: 'Remote' | 'Hybrid' | 'Onsite';
  deadline: string;
  stipendOrSalary: string;
  skills: string[];
  status: ApplicationStatus;
  appliedAt?: string;
  createdAt?: string;
};

type ApplicationsContextType = {
  applications: AppliedJob[];
  applyToJob: (job: Omit<AppliedJob, 'status' | 'appliedAt' | '_id'>) => Promise<void>;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void;
  hasApplied: (id: string | number) => boolean;
  loading: boolean;
  refresh: () => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationsContextType | undefined>(undefined);

export function ApplicationsProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<AppliedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const load = async () => {
    if (!isAuthenticated) {
      setApplications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [isAuthenticated]);

  const applyToJob = async (job: Omit<AppliedJob, 'status' | 'appliedAt' | '_id'>) => {
    const alreadyApplied = applications.some(
      (app) => String(app.jobId) === String(job.jobId)
    );
    if (alreadyApplied) return;

    try {
      await applyJob({
        jobId: job.jobId,
        company: job.company,
        role: job.role,
        location: job.location,
        type: job.type,
        mode: job.mode,
        deadline: job.deadline,
        stipendOrSalary: job.stipendOrSalary,
        skills: job.skills,
      });
      await load();
    } catch (err) {
      console.error('Failed to apply:', err);
      throw err;
    }
  };

  const updateApplicationStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((item) => (item._id === id ? { ...item, status } : item))
    );
  };

  const hasApplied = (id: string | number) =>
    applications.some((app) => String(app.jobId) === String(id));

  const value = useMemo(
    () => ({ applications, applyToJob, updateApplicationStatus, hasApplied, loading, refresh: load }),
    [applications, loading]
  );

  return (
    <ApplicationsContext.Provider value={value}>
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationsContext);
  if (!context) throw new Error('useApplications must be used inside ApplicationsProvider');
  return context;
}