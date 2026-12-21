const SESSION_KEY = 'campus_lf_session';
const STUDENTS_KEY = 'campus_lf_students';

export const DEMO_CREDENTIALS = {
  student: { email: 'student@campus.edu', password: 'student123' },
  admin: { email: 'admin@campus.edu', password: 'admin123' },
};

const DEFAULT_STUDENTS = [
  {
    id: 'stu-demo',
    name: 'Demo Student',
    rollNumber: '25CS101',
    email: 'student@campus.edu',
    password: 'student123',
    role: 'student',
  },
];

function getRegisteredStudents() {
  try {
    const raw = localStorage.getItem(STUDENTS_KEY);
    if (!raw) {
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(DEFAULT_STUDENTS));
      return [...DEFAULT_STUDENTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_STUDENTS];
  } catch {
    return [...DEFAULT_STUDENTS];
  }
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(user) {
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    rollNumber: user.rollNumber || '',
    role: user.role, // 'student' or 'admin'
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function registerStudent({ name, rollNumber, email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanName = (name || '').trim();
  const cleanRoll = (rollNumber || '').trim().toUpperCase();

  if (cleanName.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (cleanRoll.length < 3) {
    throw new Error('Please enter a valid roll number / student ID.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid campus email address.');
  }
  if (cleanEmail === DEMO_CREDENTIALS.admin.email) {
    throw new Error('This email is reserved for admin login.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const students = getRegisteredStudents();
  if (students.some((s) => s.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const newStudent = {
    id: `stu-${Date.now()}`,
    name: cleanName,
    rollNumber: cleanRoll,
    email: cleanEmail,
    password,
    role: 'student',
  };

  localStorage.setItem(STUDENTS_KEY, JSON.stringify([...students, newStudent]));
  return saveSession(newStudent);
}

export function loginStudent({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both your email and password.');
  }

  const students = getRegisteredStudents();
  const match = students.find(
    (s) => s.email.toLowerCase() === cleanEmail && s.password === password
  );

  if (!match) {
    throw new Error('Invalid student email or password.');
  }

  return saveSession(match);
}

export function loginAdmin({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (
    cleanEmail !== DEMO_CREDENTIALS.admin.email ||
    password !== DEMO_CREDENTIALS.admin.password
  ) {
    throw new Error('Invalid admin credentials.');
  }

  return saveSession({
    id: 'admin-1',
    name: 'Campus Help Desk Admin',
    email: DEMO_CREDENTIALS.admin.email,
    role: 'admin',
  });
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}