import { useState, useEffect } from 'react';
import { ref, set, push, get, remove, onValue } from 'firebase/database';
import { db, firestoreDB } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc, Timestamp, getDocs, query, where, orderBy, limit, onSnapshot, doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function Attendence() {
    const { currentUser } = useAuth();
    const [form, setForm] = useState({
        course: '',
        section: '',
        subject: '',
        timing: '',
        totalStrength: '',
    });
    const [isMonitoring, setIsMonitoring] = useState(false);
    const [currentAttendanceId, setCurrentAttendanceId] = useState(null);
    const [lastAttendance, setLastAttendance] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingMsg, setLoadingMsg] = useState('preparing report');
    const [showSuccess, setShowSuccess] = useState(false);
    const navigate = useNavigate();
    const [teacher, setTeacher] = useState(null);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleStart = async () => {
        if (!form.course || !form.section || !form.subject || !form.timing || !form.totalStrength) {
            alert('Please fill in all fields before starting attendance monitoring!');
            return;
        }
        if (!teacher || !teacher.name) {
            alert('Teacher profile not loaded. Please try again.');
            return;
        }
        try {
            const attendanceData = {
                course: form.course,
                section: form.section,
                subject: form.subject,
                subjectCode: form.timing,
                teacherEmail: currentUser.email,
                teacherName: teacher.name,
                startTime: new Date().toISOString(),
                status: 'ongoing',
                presentCount: 0,
                totalCount: 0,
                totalStrength: form.totalStrength
            };

            // Create a new entry in CurrentAttendance node
            const currentAttendanceRef = ref(db, 'CurrentAttendance');
            const newAttendanceRef = push(currentAttendanceRef);
            
            await set(newAttendanceRef, attendanceData);
            
            setCurrentAttendanceId(newAttendanceRef.key);
            setIsMonitoring(true);
            
            alert('Attendance monitoring started successfully!');
        } catch (error) {
            console.error('Error starting attendance monitoring:', error);
            alert('Failed to start attendance monitoring. Please try again.');
        }
    };

    const handleStop = async () => {
        if (!currentAttendanceId) {
            alert('No active attendance monitoring to stop!');
            return;
        }
        setLoading(true);
        setShowSuccess(false);
        try {
            // 1. Fetch current attendance data from Realtime DB
            const attendanceRef = ref(db, `CurrentAttendance/${currentAttendanceId}`);
            const snapshot = await get(attendanceRef);
            if (!snapshot.exists()) {
                setLoading(false);
                alert('Attendance data not found!');
                return;
            }
            const attendanceData = snapshot.val();

            // 2. Overwrite recentAttendance for this teacher
            const qRecent = collection(firestoreDB, 'recentAttendance');
            const { getDocs, query, where, doc, setDoc } = await import('firebase/firestore');
            const attendanceQuery = query(
                qRecent,
                where('teacherEmail', '==', attendanceData.teacherEmail)
            );
            const querySnapshot = await getDocs(attendanceQuery);
            const firestoreData = {
                ...attendanceData,
                status: 'stopped',
                endTime: Timestamp.now(),
            };
            if (!querySnapshot.empty) {
                for (const d of querySnapshot.docs) {
                    const docRef = doc(firestoreDB, 'recentAttendance', d.id);
                    await setDoc(docRef, firestoreData);
                }
            } else {
                await addDoc(collection(firestoreDB, 'recentAttendance'), firestoreData);
            }

            // 3. Store AttendenceRecord > startTime > studentArray
            // Assume attendanceData.studentArray exists, otherwise use []
            const studentArray = attendanceData.studentArray || [];
            const startTime = attendanceData.startTime;
            if (startTime) {
                const recordRef = doc(firestoreDB, 'AttendenceRecord', startTime);
                await setDoc(recordRef, { studentArray });
            }

            // 4. Remove from CurrentAttendance
            await remove(attendanceRef);

            setCurrentAttendanceId(null);
            setIsMonitoring(false);
            setLoading(false);
            setShowSuccess(true);
        } catch (error) {
            setLoading(false);
            console.error('Error stopping attendance monitoring:', error);
            alert('Failed to stop attendance monitoring. Please try again.');
        }
    };

    const handleDownload = async () => {
        if (!lastAttendance || !lastAttendance.startTime) {
            alert('No recent attendance record found.');
            return;
        }
        try {
            // Fetch the AttendenceRecord document for the latest startTime
            const recordRef = doc(firestoreDB, 'AttendenceRecord', lastAttendance.startTime);
            const recordSnap = await getDoc(recordRef);
            if (!recordSnap.exists()) {
                alert('No attendance record found for this session.');
                return;
            }
            const { studentArray } = recordSnap.data();
            if (!studentArray || typeof studentArray !== 'object' || Object.keys(studentArray).length === 0) {
                alert('No student data found for this session.');
                return;
            }
            // Convert studentArray object to array with studentId
            const students = Object.entries(studentArray).map(([studentId, data]) => ({ studentId, ...data }));
            if (students.length === 0) {
                alert('No valid student records found.');
                return;
            }
            const headers = Object.keys(students[0]);
            const csvRows = [headers.join(',')];
            for (const student of students) {
                csvRows.push(headers.map(h => JSON.stringify(student[h] ?? '')).join(','));
            }
            const csvContent = csvRows.join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `attendance_${lastAttendance.startTime}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            alert('Failed to download CSV: ' + err.message);
        }
    };

    // Real-time listener for last attendance from Firestore
    useEffect(() => {
        if (!currentUser) return;
        const qRef = collection(firestoreDB, 'recentAttendance');
        const qSnap = query(
            qRef,
            where('teacherEmail', '==', currentUser.email),
            orderBy('endTime', 'desc'),
            limit(1)
        );
        const unsubscribe = onSnapshot(qSnap, (snapshot) => {
            console.log('recentAttendance snapshot:', snapshot);
            if (!snapshot.empty) {
                const docData = snapshot.docs[0].data();
                console.log('recentAttendance doc data:', docData);
                if (!docData.endTime || !docData.endTime.toDate) {
                    console.warn('endTime missing or not a Firestore Timestamp:', docData.endTime);
                }
                setLastAttendance(docData);
            } else {
                console.log('No recentAttendance found for teacher:', currentUser.email);
                setLastAttendance(null);
            }
        }, (error) => {
            console.error('Error in recentAttendance onSnapshot:', error);
        });
        return () => unsubscribe();
    }, [currentUser]);

    useEffect(() => {
        if (!loading) return;
        let toggle = false;
        const interval = setInterval(() => {
            setLoadingMsg(toggle ? 'preparing report' : 'Please wait');
            toggle = !toggle;
        }, 1000);
        return () => clearInterval(interval);
    }, [loading]);

    useEffect(() => {
        if (!currentUser) return;
        const teacherRef = ref(db, 'teachers/' + currentUser.uid);
        const unsubscribe = onValue(teacherRef, (snapshot) => {
            setTeacher(snapshot.val());
        });
        return () => unsubscribe();
    }, [currentUser]);

    return (
        <div className="w-full flex flex-col items-center py-12">
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="relative flex flex-col items-center justify-center px-10 py-10 rounded-3xl shadow-2xl bg-white/30 border border-white/40 backdrop-blur-xl">
                        <div className="mb-6">
                            <div className="w-16 h-16 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin"></div>
                        </div>
                        <div className="text-2xl font-semibold text-gray-800 drop-shadow-lg transition-all duration-500 min-h-[2.5rem] flex items-center justify-center">
                            {loadingMsg}
                        </div>
                    </div>
                </div>
            )}
            {showSuccess && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="relative flex flex-col items-center justify-center px-10 py-10 rounded-3xl shadow-2xl bg-white/30 border border-white/40 backdrop-blur-xl">
                        <div className="mb-6">
                            <svg className="w-16 h-16 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="#bbf7d0"/>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2l4-4" stroke="#22c55e" strokeWidth="3"/>
                            </svg>
                        </div>
                        <div className="text-2xl font-semibold text-green-800 drop-shadow-lg mb-6 text-center">Attendance report prepared successfully!</div>
                        <button
                            className="mt-2 px-8 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-400 text-white font-bold text-lg shadow-lg hover:from-green-600 hover:to-green-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400"
                            onClick={() => { setShowSuccess(false); navigate('/dashboard'); }}
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
            <div className="w-full max-w-5xl flex flex-col gap-8 items-center">
                <div className="w-full flex flex-row items-center justify-between px-2 mb-2">
                    <h1 className="text-4xl font-bold text-gray-800 tracking-tight drop-shadow-lg">Attendance</h1>
                </div>
                <div className="w-full flex flex-col md:flex-row gap-8 items-stretch justify-center">
                    {/* Monitor Attendance Card */}
                    <div className="flex-1 backdrop-blur-xl bg-white/40 border border-white/30 rounded-3xl shadow-2xl p-8 flex flex-col items-center">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Monitor Attendance</h2>
                        <div className="w-full flex flex-col gap-4">
                            <input
                                type="text"
                                name="course"
                                value={form.course}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                                placeholder="Course"
                            />
                            <input
                                type="text"
                                name="section"
                                value={form.section}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                                placeholder="Section"
                            />
                            <input
                                type="text"
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                                placeholder="Subject"
                            />
                            <input
                                type="text"
                                name="timing"
                                value={form.timing}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                                placeholder="Subject Code"
                            />
                            <input
                                type="number"
                                name="totalStrength"
                                value={form.totalStrength}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                                placeholder="Total Strength of Class"
                                min="1"
                            />
                            <button
                                onClick={handleStart}
                                disabled={isMonitoring}
                                className={`w-full mt-4 py-3 px-4 rounded-lg font-medium focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                                    isMonitoring 
                                        ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                                        : 'bg-gradient-to-r from-gray-800 to-gray-600 text-white hover:from-black hover:to-gray-800 focus:ring-gray-700'
                                }`}
                            >
                                {isMonitoring ? 'Monitoring Active...' : 'Start & Monitor Attendance'}
                            </button>
                        </div>
                    </div>

                    {/* Last Attendance Card - improved style */}
                    <div className="flex-1 backdrop-blur-xl bg-white/40 border border-white/30 rounded-3xl shadow-2xl p-8 flex flex-col items-center">
                        <div className="flex items-center gap-3 mb-6">
                            <svg className="w-8 h-8 text-gray-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <h2 className="text-2xl font-bold text-gray-800">Last Attendance</h2>
                        </div>
                        {lastAttendance ? (
                        <div className="w-full flex flex-col gap-4 mb-6">
                            <div className="flex justify-between text-gray-700 text-base font-medium"><span>Date:</span><span>{lastAttendance.endTime && lastAttendance.endTime.toDate ? lastAttendance.endTime.toDate().toLocaleDateString() : '-'}</span></div>
                            <div className="flex justify-between text-gray-700 text-base font-medium"><span>Course:</span><span>{lastAttendance.course}</span></div>
                            <div className="flex justify-between text-gray-700 text-base font-medium"><span>Section:</span><span>{lastAttendance.section}</span></div>
                            <div className="flex justify-between text-gray-700 text-base font-medium"><span>Subject:</span><span>{lastAttendance.subject}</span></div>
                            <div className="flex justify-between text-gray-700 text-base font-medium"><span>Subject Code:</span><span>{lastAttendance.subjectCode}</span></div>
                            <div className="flex justify-between text-gray-700 text-base font-medium"><span>Present:</span><span>{lastAttendance.presentCount} / {lastAttendance.totalStrength}</span></div>
                        </div>
                        ) : (
                        <div className="w-full flex flex-col gap-4 mb-6 text-gray-500">No recent attendance found.</div>
                        )}
                        <button
                            onClick={handleDownload}
                            className="w-full bg-gradient-to-r from-gray-800 to-gray-600 text-white py-3 px-4 rounded-lg font-medium hover:from-black hover:to-gray-800 focus:ring-2 focus:ring-gray-700 focus:ring-offset-2 transition-all duration-200"
                        >
                            Download Excel
                        </button>
                    </div>
                </div>
                {/* Ongoing Attendance Card */}
                <div className="w-full max-w-5xl mt-8 backdrop-blur-xl bg-white/40 border border-white/30 rounded-3xl shadow-2xl p-8 flex flex-col items-center">
                    <div className="flex items-center gap-3 mb-6">
                        <svg className="w-8 h-8 text-green-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"/><circle cx="12" cy="12" r="5" fill="#22c55e"/><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 2" stroke="#fff" strokeWidth="2"/></svg>
                        <h2 className="text-2xl font-bold text-gray-800">Ongoing Attendance</h2>
                    </div>
                    <div className="w-full flex flex-col gap-4 mb-6">
                        <div className="flex justify-between text-gray-700 text-base font-medium"><span>Course:</span><span>{isMonitoring ? form.course : '-'}</span></div>
                        <div className="flex justify-between text-gray-700 text-base font-medium"><span>Section:</span><span>{isMonitoring ? form.section : '-'}</span></div>
                        <div className="flex justify-between text-gray-700 text-base font-medium"><span>Subject:</span><span>{isMonitoring ? form.subject : '-'}</span></div>
                        <div className="flex justify-between text-gray-700 text-base font-medium"><span>Subject Code:</span><span>{isMonitoring ? form.timing : '-'}</span></div>
                        <div className="flex justify-between text-green-700 text-base font-semibold"><span>Status:</span><span>{isMonitoring ? 'Ongoing' : '-'}</span></div>
                    </div>
                    <button
                        className={`w-full py-3 px-4 rounded-lg font-medium focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                            isMonitoring 
                                ? 'bg-gradient-to-r from-red-600 to-red-400 text-white hover:from-red-700 hover:to-red-600 focus:ring-red-700' 
                                : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                        }`}
                        onClick={handleStop}
                        disabled={!isMonitoring}
                    >
                        {isMonitoring ? 'Stop Attendance' : 'No Active Monitoring'}
                    </button>
                </div>
            </div>
        </div>
    );
}