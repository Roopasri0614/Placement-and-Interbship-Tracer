// ============================================================
//  src/app/lib/api.ts  — FIXED VERSION
//  Changes:
//   1. updateProfile() now accepts and sends ALL profile fields
//      (not just 6 — previously dropped projects, certifications,
//       workExperience, batch, education, etc.)
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const loginUser = async (email: string, password: string) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Invalid credentials');
  }
  return res.json();
};

export const registerUser = async (
  email: string,
  password: string,
  role: 'student' | 'recruiter' | 'admin'
) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Registration failed');
  }
  return res.json();
};

export const forgotPassword = async (email: string, newPassword: string) => {
  const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, newPassword }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Password reset failed');
  }
  return res.json();
};

// ─── Profile ──────────────────────────────────────────────────────────────────

export async function getProfile() {
  const res = await fetch(`${BASE_URL}/profile`, { headers: authHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || data.message || `Failed to fetch profile (${res.status})`);
  }
  return res.json();
}

// ✅ FIXED: now accepts the full profile object (all fields)
// Previously only sent: name, department, cgpa, skills, avatar, resumeUrl
// Now sends everything the backend ALLOWED_FIELDS list supports
export async function updateProfile(data: Record<string, unknown>) {
  const res = await fetch(`${BASE_URL}/profile`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return res.json();
}

// ─── Applications ─────────────────────────────────────────────────────────────

export async function getApplications() {
  const res = await fetch(`${BASE_URL}/applications`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch applications');
  return res.json();
}

export async function getAllApplications() {
  const res = await fetch(`${BASE_URL}/applications/all`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch all applications');
  return res.json();
}

export const applyJob = async (data: unknown) => {
  const res = await fetch(`${BASE_URL}/applications`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Failed to apply');
  }
  return res.json();
};

export async function updateApplicationStatus(id: string, status: string) {
  const res = await fetch(`${BASE_URL}/applications/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}

export async function getApplicationStats() {
  const res = await fetch(`${BASE_URL}/applications/stats`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

// ─── Jobs ─────────────────────────────────────────────────────────────────────

export async function getJobs() {
  const res = await fetch(`${BASE_URL}/jobs`);
  if (!res.ok) throw new Error('Failed to fetch jobs');
  return res.json();
}

export async function postJob(data: unknown) {
  const res = await fetch(`${BASE_URL}/jobs`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to post job');
  }
  return res.json();
}

export async function deleteJob(id: string) {
  const res = await fetch(`${BASE_URL}/jobs/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete job');
  return res.json();
}

// ─── Resume ───────────────────────────────────────────────────────────────────

export async function getResume() {
  const res = await fetch(`${BASE_URL}/resume`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error('Failed to fetch resume');
  return res.json();
}

export async function uploadResume(file: File) {
  const formData = new FormData();
  formData.append('resume', file);
  const res = await fetch(`${BASE_URL}/resume`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Upload failed');
  }
  return res.json();
}

export async function deleteResume() {
  const res = await fetch(`${BASE_URL}/resume`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error('Failed to delete resume');
  return res.json();
}