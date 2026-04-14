import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../utils/db';
import { LogOut, UserPlus, PlayCircle, Clock, Users, RefreshCw, BarChart3, Settings } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  // Student Creation State
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentMsg, setStudentMsg] = useState({ type: '', text: '' });

  // Student Report State
  const [studentsList, setStudentsList] = useState([]);
  const [globalTotalClasses, setGlobalTotalClasses] = useState('');
  const [globalClassesMsg, setGlobalClassesMsg] = useState({ type: '', text: '' });

  // Session State
  const [activeSession, setActiveSession] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [sessionMsg, setSessionMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      navigate('/admin-login');
      return;
    }
    checkActiveSession();
    fetchStudentsList();
  }, [navigate]);

  const fetchStudentsList = () => {
    setStudentsList(db.getStudents());
  };

  useEffect(() => {
    let timer;
    if (timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && activeSession) {
      setActiveSession(null);
    }
    return () => clearInterval(timer);
  }, [timeLeft, activeSession]);

  const checkActiveSession = () => {
    const sessions = db.getSessions();
    if (sessions.length > 0) {
      // Get the most recent session
      const session = sessions[sessions.length - 1];
      const startTime = session.start_time;
      const now = new Date().getTime();
      const diff = Math.floor((now - startTime) / 1000);
      
      if (diff < session.duration) {
        setActiveSession(session);
        setTimeLeft(session.duration - diff);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin-login');
  };

  const handleCreateStudent = (e) => {
    e.preventDefault();
    setStudentMsg({ type: '', text: '' });
    
    const students = db.getStudents();
    if (students.find(s => s.student_id === studentId)) {
      setStudentMsg({ type: 'error', text: 'Student ID already exists.' });
      return;
    }
    
    students.push({
      id: Date.now().toString(),
      student_id: studentId,
      name: studentName,
      password: studentPassword,
      total_classes: 0,
      attended_classes: 0
    });
    
    db.setStudents(students);
    setStudentMsg({ type: 'success', text: 'Student created successfully!' });
    setStudentId('');
    setStudentName('');
    setStudentPassword('');
    fetchStudentsList();
  };

  const generateCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleStartSession = () => {
    setSessionMsg({ type: '', text: '' });
    
    const code = generateCode();
    const newSession = {
      id: Date.now().toString(),
      code,
      start_time: new Date().getTime(),
      duration: 120
    };
    
    const sessions = db.getSessions();
    sessions.push(newSession);
    db.setSessions(sessions);
    
    // Increment total_classes for all students
    const students = db.getStudents();
    const updatedStudents = students.map(s => ({
      ...s,
      total_classes: (s.total_classes || 0) + 1
    }));
    db.setStudents(updatedStudents);
    
    setActiveSession(newSession);
    setTimeLeft(120);
    setSessionMsg({ type: 'success', text: 'Session started successfully!' });
    fetchStudentsList();
  };

  const handleUpdateTotalClasses = (e) => {
    e.preventDefault();
    setGlobalClassesMsg({ type: '', text: '' });
    
    if (globalTotalClasses === '' || isNaN(globalTotalClasses)) {
      setGlobalClassesMsg({ type: 'error', text: 'Please enter a valid number.' });
      return;
    }
    
    const newTotal = parseInt(globalTotalClasses, 10);
    const students = db.getStudents();
    const updatedStudents = students.map(s => ({
      ...s,
      total_classes: newTotal
    }));
    db.setStudents(updatedStudents);
    setGlobalClassesMsg({ type: 'success', text: `Total classes updated to ${newTotal} for all students!` });
    setGlobalTotalClasses('');
    fetchStudentsList();
  };

  const calculatePercentage = (attended, total) => {
    if (!total || total === 0) return 'N/A';
    return ((attended / total) * 100).toFixed(2) + '%';
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <header className="flex justify-between items-center glass-panel p-6">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-slate-400">Manage students and active attendance sessions</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors">
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Create Student Panel */}
        <section className="glass-panel p-8">
          <div className="flex items-center gap-3 mb-6">
            <UserPlus className="w-6 h-6 text-indigo-400" />
            <h2 className="text-xl">Create Student Account</h2>
          </div>
          
          <form onSubmit={handleCreateStudent} className="space-y-4">
            {studentMsg.text && (
              <div className={`p-3 rounded-md text-sm ${studentMsg.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/50' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/50'}`}>
                {studentMsg.text}
              </div>
            )}
            
            <input
              type="text"
              placeholder="Student ID (e.g., S12345)"
              className="input-field"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Full Name"
              className="input-field"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="input-field"
              value={studentPassword}
              onChange={(e) => setStudentPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary">Create Account</button>
          </form>
        </section>

        {/* Start Session Panel */}
        <section className="glass-panel p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <PlayCircle className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl">Attendance Session</h2>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-600 rounded-xl p-8 bg-slate-800/30">
            {activeSession ? (
              <div className="text-center space-y-6">
                <div>
                  <p className="text-slate-400 mb-2 uppercase tracking-wide text-sm font-semibold">Active Code</p>
                  <p className="text-6xl font-mono text-emerald-400 tracking-widest">{activeSession.code}</p>
                </div>
                
                <div className="flex items-center justify-center gap-2 text-2xl font-mono bg-slate-800 py-3 px-6 rounded-lg shadow-inner">
                  <Clock className={`w-6 h-6 ${timeLeft < 30 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
                  <span className={timeLeft < 30 ? 'text-red-400' : 'text-white'}>{formatTime(timeLeft)}</span>
                </div>
                
                <p className="text-sm text-slate-500">Students must enter this code before the timer expires.</p>
              </div>
            ) : (
              <div className="text-center w-full">
                <p className="text-slate-400 mb-6 font-medium">No active session.</p>
                
                {sessionMsg.text && (
                  <div className={`mb-6 p-3 rounded-md text-sm ${sessionMsg.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/50' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/50'}`}>
                    {sessionMsg.text}
                  </div>
                )}
                
                <button 
                  onClick={handleStartSession} 
                  className="btn-primary w-auto px-8 py-3 flex items-center justify-center gap-2 mx-auto"
                >
                  <PlayCircle className="w-5 h-5" />
                  Start New Session
                </button>
              </div>
            )}
          </div>
        </section>

      </div>

      <div className="grid md:grid-cols-1 gap-8 mt-2">
        {/* Update Total Classes Panel */}
        <section className="glass-panel p-8">
          <div className="flex items-center gap-3 mb-6">
            <Settings className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl">Update Total Classes</h2>
          </div>
          
          <form onSubmit={handleUpdateTotalClasses} className="space-y-4 max-w-md">
            <p className="text-sm text-slate-400 mb-4">
              Use this to align all students to a specific total number of classes. Useful if students joined late.
            </p>
            {globalClassesMsg.text && (
              <div className={`p-3 rounded-md text-sm ${globalClassesMsg.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/50' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/50'}`}>
                {globalClassesMsg.text}
              </div>
            )}
            
            <div className="flex gap-4">
              <input
                type="number"
                min="0"
                placeholder="Total Classes Held"
                className="input-field flex-1"
                value={globalTotalClasses}
                onChange={(e) => setGlobalTotalClasses(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary w-auto whitespace-nowrap px-6">Update</button>
            </div>
          </form>
        </section>

        {/* Student Report Panel */}
        <section className="glass-panel p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl">Student Attendance Report</h2>
            </div>
            <button onClick={fetchStudentsList} className="text-slate-400 hover:text-white transition-colors" title="Refresh List">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400 uppercase text-xs tracking-wider">
                  <th className="p-4 rounded-tl-lg bg-slate-800/30">Student ID</th>
                  <th className="p-4 bg-slate-800/30">Name</th>
                  <th className="p-4 bg-slate-800/30 text-center">Attended</th>
                  <th className="p-4 bg-slate-800/30 text-center">Total Classes</th>
                  <th className="p-4 rounded-tr-lg bg-slate-800/30 text-right">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {studentsList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-500">No students registered yet.</td>
                  </tr>
                ) : (
                  studentsList.map((student) => {
                    const percentage = calculatePercentage(student.attended_classes || 0, student.total_classes || 0);
                    return (
                      <tr key={student.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="p-4 font-mono text-sm text-indigo-300">{student.student_id}</td>
                        <td className="p-4 font-medium">{student.name}</td>
                        <td className="p-4 text-center text-emerald-400">{student.attended_classes}</td>
                        <td className="p-4 text-center">{student.total_classes}</td>
                        <td className="p-4 text-right font-bold text-white">{percentage}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

    </div>
  );
};

export default AdminDashboard;
