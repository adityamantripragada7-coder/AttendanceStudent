// LocalStorage mock database to replace Supabase

const initializeDB = () => {
  if (!localStorage.getItem('db_students')) localStorage.setItem('db_students', JSON.stringify([]));
  if (!localStorage.getItem('db_sessions')) localStorage.setItem('db_sessions', JSON.stringify([]));
  if (!localStorage.getItem('db_attendance')) localStorage.setItem('db_attendance', JSON.stringify([]));
};

export const db = {
  getStudents: () => JSON.parse(localStorage.getItem('db_students') || '[]'),
  setStudents: (data) => localStorage.setItem('db_students', JSON.stringify(data)),
  
  getSessions: () => JSON.parse(localStorage.getItem('db_sessions') || '[]'),
  setSessions: (data) => localStorage.setItem('db_sessions', JSON.stringify(data)),
  
  getAttendance: () => JSON.parse(localStorage.getItem('db_attendance') || '[]'),
  setAttendance: (data) => localStorage.setItem('db_attendance', JSON.stringify(data))
};

initializeDB();
