import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../utils/db';
import { LogOut, Send, CheckCircle2, XCircle, PieChart, Activity, CalendarDays } from 'lucide-react';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [stats, setStats] = useState({ total_classes: 0, attended_classes: 0 });
  
  const [code, setCode] = useState('');
  const [submitMsg, setSubmitMsg] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const studentData = localStorage.getItem('studentData');
    if (!studentData) {
      navigate('/student-login');
      return;
    }
    
    const parsed = JSON.parse(studentData);
    setStudent(parsed);
    fetchStats(parsed.student_id);
  }, [navigate]);

  const fetchStats = (studentId) => {
    const students = db.getStudents();
    const currentStudent = students.find(s => s.student_id === studentId);
    if (currentStudent) {
      setStats({
        total_classes: currentStudent.total_classes,
        attended_classes: currentStudent.attended_classes
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('studentData');
    navigate('/student-login');
  };

  const calculatePercentage = () => {
    const total = stats.total_classes || 0;
    const attended = stats.attended_classes || 0;
    if (!total || total === 0) return 'N/A';
    return ((attended / total) * 100).toFixed(2) + '%';
  };

  const handleSubmitCode = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitMsg({ type: '', text: '' });

    // 1. Fetch most recent session
    const sessions = db.getSessions();
    if (sessions.length === 0) {
      setSubmitMsg({ type: 'error', text: 'No active attendance session.' });
      setIsSubmitting(false);
      return;
    }

    const activeSession = sessions[sessions.length - 1];
    
    // 2. Check time window
    const startTime = activeSession.start_time;
    const now = new Date().getTime();
    const diff = Math.floor((now - startTime) / 1000);
    
    if (diff > activeSession.duration) {
      setSubmitMsg({ type: 'error', text: 'Attendance session has closed.' });
      setIsSubmitting(false);
      return;
    }

    // 3. Check code match
    if (code !== activeSession.code) {
      setSubmitMsg({ type: 'error', text: 'Incorrect code. Please try again.' });
      setIsSubmitting(false);
      return;
    }

    // 4. Record attendance & duplicate check
    const attendance = db.getAttendance();
    const alreadyAttended = attendance.find(a => a.student_id === student.student_id && a.session_id === activeSession.id);
    
    if (alreadyAttended) {
      setSubmitMsg({ type: 'error', text: 'Attendance already recorded for this session.' });
      setIsSubmitting(false);
      return;
    }

    attendance.push({
      id: Date.now().toString(),
      student_id: student.student_id,
      session_id: activeSession.id,
      date: new Date().toISOString().split('T')[0]
    });
    db.setAttendance(attendance);

    // 5. Increment attended_classes
    const students = db.getStudents();
    const updatedStudents = students.map(s => {
      if (s.student_id === student.student_id) {
        return { ...s, attended_classes: (s.attended_classes || 0) + 1 };
      }
      return s;
    });
    db.setStudents(updatedStudents);

    setSubmitMsg({ type: 'success', text: 'Attendance marked successfully!' });
    setCode('');
    fetchStats(student.student_id);
    
    setIsSubmitting(false);
  };

  if (!student) return null;

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <header className="flex justify-between items-center glass-panel p-6">
        <div>
          <h1 className="text-2xl font-bold">Student Dashboard</h1>
          <p className="text-emerald-400 font-medium tracking-wide">Welcome, {student.name} ({student.student_id})</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors">
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Submit Attendance */}
        <section className="glass-panel p-8">
          <h2 className="text-xl mb-6">Mark Attendance</h2>
          
          <div className="flex items-center gap-2 text-slate-400 mb-8 border-l-4 border-indigo-500 pl-4 py-1">
            <CalendarDays className="w-5 h-5" />
            <span>Today's Date: {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          
          <form onSubmit={handleSubmitCode} className="space-y-6">
            
            {submitMsg.text && (
              <div className={`flex items-start gap-3 p-4 rounded-xl text-sm ${submitMsg.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/50' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/50'}`}>
                {submitMsg.type === 'error' ? <XCircle className="w-5 h-5 shrink-0" /> : <CheckCircle2 className="w-5 h-5 shrink-0" />}
                <span className="font-medium pt-0.5">{submitMsg.text}</span>
              </div>
            )}
            
            <div>
              <label className="block text-slate-400 mb-2 text-sm uppercase tracking-wider font-semibold">Enter 4-Digit Code</label>
              <input
                type="text"
                maxLength={4}
                className="input-field text-3xl tracking-widest text-center font-mono py-4"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0000"
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="btn-primary !bg-emerald-600 hover:!bg-emerald-500 h-14 flex items-center justify-center gap-2 text-lg"
              disabled={isSubmitting || code.length !== 4}
            >
              <Send className="w-5 h-5" />
              {isSubmitting ? 'Submitting...' : 'Submit Attendance'}
            </button>
          </form>
        </section>

        {/* Stats Panel */}
        <section className="glass-panel p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <PieChart className="w-6 h-6 text-indigo-400" />
            <h2 className="text-xl">Your Attendance Report</h2>
          </div>
          
          <div className="flex-1 flex flex-col justify-center gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">Total Classes</p>
                <p className="text-4xl font-bold text-white">{stats.total_classes}</p>
              </div>
              
              <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">Attended</p>
                <p className="text-4xl font-bold text-emerald-400">{stats.attended_classes}</p>
              </div>
            </div>
            
            <div className="bg-indigo-500/10 p-8 rounded-xl border border-indigo-500/30 flex items-center justify-between">
              <div>
                <p className="text-indigo-300 text-sm font-semibold uppercase tracking-wider mb-1">Percentage</p>
                <p className="text-5xl font-bold text-white drop-shadow-sm">
                  {calculatePercentage()}
                </p>
              </div>
              <Activity className="w-16 h-16 text-indigo-400/20" />
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default StudentDashboard;
