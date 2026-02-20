import { useState, useEffect } from "react";
import Profile from "../assets/profile.png";
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { ref, onValue } from 'firebase/database';
import { useNavigate } from 'react-router-dom';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaUserTie, FaRegCommentDots, FaQuoteLeft } from 'react-icons/fa';

export default function Dashboard() {
    const { currentUser } = useAuth();
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [latestStudentMsg, setLatestStudentMsg] = useState(null);

    useEffect(() => {
        if (!currentUser) return;
        const teacherRef = ref(db, 'teachers/' + currentUser.uid);
        const unsubscribe = onValue(teacherRef, (snapshot) => {
            setTeacher(snapshot.val());
            setLoading(false);
        });
        // Fetch latest student message
        const msgRef = ref(db, 'StudentQuery/student msg');
        const unsubscribeMsg = onValue(msgRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                // Convert to array, sort by timestamp descending
                const arr = Object.entries(data).map(([key, value]) => ({ id: key, ...value }));
                arr.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
                setLatestStudentMsg(arr[0]);
            } else {
                setLatestStudentMsg(null);
            }
        });
        return () => {
            unsubscribe();
            unsubscribeMsg();
        };
    }, [currentUser]);

    return (
        <div className="w-full flex flex-col items-center py-12">
            <div className="w-full max-w-5xl flex flex-col gap-8 items-center">
                {/* Header */}
                <div className="w-full flex flex-row items-center justify-between px-2">
                    <h1 className="text-4xl font-bold text-gray-800 tracking-tight drop-shadow-lg">Dashboard</h1>
                    <button
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-gray-800 to-gray-600 text-white font-semibold shadow-md hover:from-black hover:to-gray-800 transition-all"
                        onClick={() => navigate('/complete-profile')}
                    >
                        Edit Profile
                    </button>
                </div>
                <div className="w-full flex flex-col md:flex-row gap-8 items-stretch">
                    {/* Profile Card */}
                    <div className="flex-1 min-w-[320px] max-w-md bg-gradient-to-br from-white/60 via-white/30 to-white/10 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-2xl p-0 flex flex-col items-center relative overflow-hidden">
                        <div className="w-full flex flex-col items-center bg-white/30 rounded-t-3xl pt-8 pb-4 px-8 border-b border-white/30">
                            <img src={Profile} alt="Profile" className="rounded-full h-32 w-32 border-4 border-white shadow-lg mb-4" />
                            {loading ? (
                                <div className="text-gray-500 text-lg mt-4">Loading profile...</div>
                            ) : teacher ? (
                                <>
                                    <div className="flex flex-col items-center mb-2">
                                        <span className="flex items-center gap-2 text-2xl font-bold text-gray-800 mb-1"><FaUserTie className="text-gray-500" />{teacher.name}</span>
                                        <span className="text-lg text-gray-600 font-medium">{teacher.designation}</span>
                                    </div>
                                    <span className="text-base text-gray-500 text-center mb-2">{teacher.university}</span>
                                </>
                            ) : (
                                <div className="text-red-500 text-lg mt-4">Profile not found.</div>
                            )}
                        </div>
                        <div className="w-full flex flex-col gap-3 px-8 py-6">
                            {teacher && (
                                <>
                                    <div className="flex items-center gap-3 text-gray-700">
                                        <FaEnvelope className="text-gray-500" />
                                        <span className="font-semibold">Email:</span>
                                        <span className="text-gray-600 truncate">{teacher.email}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-700">
                                        <FaPhone className="text-gray-500" />
                                        <span className="font-semibold">Phone:</span>
                                        <span className="text-gray-600">{teacher.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-700">
                                        <FaMapMarkerAlt className="text-gray-500" />
                                        <span className="font-semibold">Address:</span>
                                        <span className="text-gray-600">{teacher.address}</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    {/* Overview Cards */}
                    <div className="flex-1 flex flex-col gap-8">
                        <div className="flex-1 min-w-[240px] h-full flex flex-col justify-between backdrop-blur-xl bg-white/40 border border-white/30 rounded-3xl shadow-2xl p-8">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">Attendance Overview</h3>
                            <div className="flex flex-row gap-6 flex-1 items-center justify-center">
                                <div className="flex-1 flex flex-col items-center">
                                    <span className="text-3xl font-bold text-gray-800">95%</span>
                                    <span className="text-gray-600">This Month</span>
                                </div>
                                <div className="flex-1 flex flex-col items-center">
                                    <span className="text-3xl font-bold text-gray-800">98%</span>
                                    <span className="text-gray-600">Last Month</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 min-w-[240px] h-full flex flex-col justify-between bg-gradient-to-br from-white/60 via-white/30 to-white/10 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-2xl p-0 overflow-hidden">
                            <div className="flex flex-row items-center gap-3 bg-white/30 rounded-t-3xl px-8 pt-8 pb-4 border-b border-white/30">
                                <FaRegCommentDots className="w-7 h-7 text-blue-500" />
                                <h3 className="text-xl font-semibold text-gray-800">Student Queries</h3>
                            </div>
                            <div className="flex-1 flex flex-col justify-center px-8 py-8">
                                {latestStudentMsg ? (
                                    <div className="w-full flex flex-col items-start gap-2">
                                        <span className="text-base font-semibold text-blue-700 flex items-center gap-2">
                                            {latestStudentMsg.name || 'Unknown Student'}:
                                            <span className="text-base font-normal text-gray-700">{latestStudentMsg.message || latestStudentMsg.msg || 'No message.'}</span>
                                        </span>
                                    </div>
                                ) : (
                                    <div className="text-gray-500 text-base">No new queries.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

