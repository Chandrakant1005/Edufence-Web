import Logo from '/Logo_only.png';
import Logo_text from '/Logo_text.png';
import Home from '../assets/home.png';
import Support from "../assets/support.png";
import Profile from '../assets/profile.png';
import Attendence from '../assets/attendence.png';
import Registration from '../assets/registration.png';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { ref, onValue } from 'firebase/database';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { ref as dbRef, set as dbSet } from 'firebase/database';

export default function Navbar({page, setPage}) {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [studentModalOpen, setStudentModalOpen] = useState(false);
    const [studentForm, setStudentForm] = useState({
      name: '',
      email: '',
      studentId: '',
      course: '',
      branch: ''
    });
    const [teacherEmail, setTeacherEmail] = useState('');
    const [teacherPassword, setTeacherPassword] = useState('');
    const [studentLoading, setStudentLoading] = useState(false);
    const [studentError, setStudentError] = useState('');
    const [studentSuccess, setStudentSuccess] = useState('');

    useEffect(() => {
        if (!currentUser) return;
        const teacherRef = ref(db, 'teachers/' + currentUser.uid);
        const unsubscribe = onValue(teacherRef, (snapshot) => {
            setTeacher(snapshot.val());
            setLoading(false);
        });
        return () => unsubscribe();
    }, [currentUser]);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out:', error);
        }
    };

    const scrollToSection = (sectionId, pageName) => {
        setPage(pageName);
        setTimeout(() => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 0);
    };

    const handleStudentInput = (e) => {
      setStudentForm({ ...studentForm, [e.target.name]: e.target.value });
    };

    const handleStudentRegister = async (e) => {
      e.preventDefault();
      setStudentLoading(true);
      setStudentError('');
      setStudentSuccess('');
      const { name, email, studentId, course, branch } = studentForm;
      if (!name || !email || !studentId || !course || !branch || !teacherEmail || !teacherPassword) {
        setStudentError('All fields are required, including your email and password.');
        setStudentLoading(false);
        return;
      }
      try {
        const auth = getAuth();
        // Register student with studentId as password
        const userCredential = await createUserWithEmailAndPassword(auth, email, studentId);
        const uid = userCredential.user.uid;
        await dbSet(dbRef(db, 'students/' + uid), {
          name, email, studentId, course, branch
        });
        // Sign back in as teacher using teacherEmail and teacherPassword
        await signInWithEmailAndPassword(auth, teacherEmail, teacherPassword);
        setStudentSuccess('Student registered successfully!');
        setStudentForm({ name: '', email: '', studentId: '', course: '', branch: '' });
        setTeacherEmail('');
        setTeacherPassword('');
      } catch (err) {
        setStudentError(err.message);
      } finally {
        setStudentLoading(false);
      }
    };

    return(
        <>
        <div className="flex flex-col min-w-80 w-90 h-full backdrop-blur-xl bg-white/75">
         <div className="flex flex-row w-full h-20 justify-center items-center mt-10 gap-3 ">
               <img src={Logo} className='w-12 h-15'/>
               <img src={Logo_text} className='w-40 h-8 mt-4' />
         </div>
         <div className='mt-10 flex flex-col justify-between h-full w-full'>
       <div>
         <div className='flex flex-row w-full  items-center gap-4 h-15 hover:scale-110' onClick={() => scrollToSection("dashboard-section", "Home")}>
           <div className={`w-1.5 h-1/2 bg-black rounded-3xl ${ page === "Home" ? "flex" : "hidden"}`}></div>
            <img src={Home} className={` w-5 h-5 filter  ${ page=== "Home" ? "invert ml-5":"invert brightness-100 opacity-40 ml-10"} `} />
            <p className={`text-xl [letter-spacing:1px] font-semibold ${ page === "Home" ? "text-black " : "text-gray-600"} `}>Dashboard</p>
         </div>
         <div className='flex flex-row w-full  items-center gap-5 h-15 hover:scale-110' onClick={() => scrollToSection("attendence-section", "Attendence")}>
            <div className={`w-1.5 h-1/2 bg-black rounded-3xl ${ page === "Attendence" ? "flex" : "hidden"}`}></div>
            <img src={Attendence} className={` w-7 h-7 filter  ${ page=== "Attendence" ? "invert ml-5":"invert brightness-100 opacity-40 ml-10"} `} />
            <p className={`text-xl [letter-spacing:1px] font-semibold ${ page === "Attendence" ? "text-black " : "text-gray-600"} `}>Attendence</p>
         </div>

         <div className='flex flex-row w-full  items-center gap-5 h-15 hover:scale-110' onClick={() => scrollToSection("support-section", "Registration")}>
            <div className={`w-1.5 h-1/2 bg-black rounded-3xl ${ page === "Registration" ? "flex" : "hidden"}`}></div>
            <img src={Registration} className={` w-8 h-8 filter  ${ page=== "Registration" ? "invert ml-5":"invert brightness-100 opacity-40 ml-10"} `} />
            <p className={`text-xl [letter-spacing:1px] font-semibold ${ page === "Registration" ? "text-black " : "text-gray-600"} `}>Fetch Attendence</p>
         </div>

         <div className='flex flex-row w-full  items-center gap-5 h-15 hover:scale-110' onClick={() => setStudentModalOpen(true)}>
            <div className={`w-1.5 h-1/2 bg-black rounded-3xl ${ page === "StudentRegistration" ? "flex" : "hidden"}`}></div>
            <img src={Registration} className={` w-8 h-8 filter  ${ page=== "StudentRegistration" ? "invert ml-5":"invert brightness-100 opacity-40 ml-10"} `} />
            <p className={`text-xl [letter-spacing:1px] font-semibold ${ page === "StudentRegistration" ? "text-black " : "text-gray-600"} `}>Student Registration</p>
         </div>

         <div className='flex flex-row w-full  items-center gap-5 h-15 hover:scale-110' onClick={() => setDialogOpen(true)}>
            <div className={`w-1.5 h-1/2 bg-black rounded-3xl ${ page === "Support" ? "flex" : "hidden"}`}></div>
            <img src={Support} className={` w-7 h-7 filter  ${ page=== "Support" ? "invert ml-5":"invert brightness-100 opacity-40 ml-10"} `} />
            <p className={`text-xl [letter-spacing:1px] font-semibold ${ page === "Support" ? "text-black " : "text-gray-600"} `}>Support</p>
         </div>
        

         </div>

         <div className='flex flex-col w-full justify-center items-center mb-15'>
          <img src={Profile} className='rounded-full w-15 h-15'/>
          {loading ? (
            <p className='text-xl mt-1 text-gray-400'>Loading...</p>
          ) : teacher ? (
            <>
              <p className='text-xl mt-1 '>{teacher.email}</p>
              <p className='text-gray-500'>{teacher.designation}</p>
            </>
          ) : (
            <>
              <p className='text-xl mt-1 '>{currentUser?.email || 'User'}</p>
              <p className='text-gray-500'>Designation</p>
            </>
          )}
          <button 
            onClick={handleLogout}
            className="text-sm text-red-600 font-semibold hover:scale-120 hover:text-red-700 transition-colors cursor-pointer"
          >
            Sign out
          </button>

         </div>
         </div>
         </div>
        {dialogOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
             <div className="bg-white rounded-2xl shadow-2xl p-8 min-w-[320px] flex flex-col items-center gap-6">
               <h2 className="text-2xl font-bold text-gray-800 mb-2">Support</h2>
               <button
                 className="w-full bg-gradient-to-r from-gray-800 to-gray-600 text-white py-3 px-4 rounded-lg font-medium hover:from-black hover:to-gray-800 transition-all duration-200"
                 onClick={() => { setDialogOpen(false); navigate('/chat'); }}
               >
                 Chat with Student
               </button>
               <button
                 className="w-full bg-gradient-to-r from-blue-600 to-blue-400 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-blue-600 transition-all duration-200"
                 onClick={() => { setDialogOpen(false); alert('Connecting to customer care...'); }}
               >
                 Chat with Customer Care
               </button>
               <button
                 className="mt-2 text-gray-500 hover:text-gray-800 text-sm"
                 onClick={() => setDialogOpen(false)}
               >
                 Cancel
               </button>
             </div>
           </div>
         )}
        {studentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-2xl shadow-2xl p-8 min-w-[340px] flex flex-col items-center gap-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Student Registration</h2>
              <form className="w-full flex flex-col gap-4" onSubmit={handleStudentRegister}>
                <input type="text" name="name" value={studentForm.name} onChange={handleStudentInput} placeholder="Name" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                <input type="email" name="email" value={studentForm.email} onChange={handleStudentInput} placeholder="Email" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                <input type="text" name="studentId" value={studentForm.studentId} onChange={handleStudentInput} placeholder="Student ID" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                <input type="text" name="course" value={studentForm.course} onChange={handleStudentInput} placeholder="Course" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                <input type="text" name="branch" value={studentForm.branch} onChange={handleStudentInput} placeholder="Branch" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                <input type="email" name="teacherEmail" value={teacherEmail} onChange={e => setTeacherEmail(e.target.value)} placeholder="Your Email (for security)" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                <input type="password" name="teacherPassword" value={teacherPassword} onChange={e => setTeacherPassword(e.target.value)} placeholder="Your Password (for security)" className="px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 bg-white/50" />
                {studentError && <div className="text-red-600 text-sm">{studentError}</div>}
                {studentSuccess && <div className="text-green-600 text-sm">{studentSuccess}</div>}
                <button type="submit" disabled={studentLoading} className="w-full bg-gradient-to-r from-gray-800 to-gray-600 text-white py-3 px-4 rounded-lg font-medium hover:from-black hover:to-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                  {studentLoading ? 'Registering...' : 'Register Student'}
                </button>
                <button type="button" className="mt-2 text-gray-500 hover:text-gray-800 text-sm" onClick={() => setStudentModalOpen(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}
        </>
    )
}