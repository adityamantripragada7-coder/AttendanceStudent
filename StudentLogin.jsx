import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../utils/db';
import { Lock, UserCircle } from 'lucide-react';

const StudentLogin = () => {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    const students = db.getStudents();
    const student = students.find(s => s.student_id === studentId && s.password === password);

    if (!student) {
      setError('Invalid Student ID or password.');
      return;
    }

    localStorage.setItem('studentData', JSON.stringify({
      id: student.id,
      student_id: student.student_id,
      name: student.name
    }));
    
    navigate('/student-dashboard');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="glass-panel w-full max-w-md p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-emerald-500/20 p-4 rounded-full mb-4">
            <UserCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-center">Student Portal</h2>
          <p className="text-slate-400 text-sm mt-1">Sign in to mark your attendance</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-md text-center">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div className="relative">
              <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Student ID (e.g. S12345)"
                className="input-field pl-10 h-12"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              />
            </div>
            
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                placeholder="Password"
                className="input-field pl-10 h-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary h-12 mt-4 !bg-emerald-500 hover:!bg-emerald-600">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
};

export default StudentLogin;
