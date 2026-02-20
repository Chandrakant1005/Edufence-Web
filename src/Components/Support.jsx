import { useState } from 'react';

export default function Support() {
    const [date, setDate] = useState('');
    const [course, setCourse] = useState('');
    const [section, setSection] = useState('');
    const [subject, setSubject] = useState('');
    const [search, setSearch] = useState(null);

    const handleSearch = () => {
        setSearch({ date, course, section, subject });
    };

    return(
        <div className="w-full flex flex-col items-center py-12">
            <div className="w-full max-w-5xl flex flex-col gap-8 items-center">
                <div className="w-full flex flex-row items-center justify-between px-2 mb-2">
                    <h1 className="text-4xl font-bold text-gray-800 tracking-tight drop-shadow-lg">Fetch Attendance</h1>
                </div>
                <div className="w-full backdrop-blur-xl bg-white/40 border border-white/30 rounded-3xl shadow-2xl p-8 flex flex-col items-center">
                    <div className="w-full flex flex-col md:flex-row gap-4 mb-6">
                        <input
                            type="text"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            className="flex-1 min-w-[160px] px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                            placeholder="Course"
                        />
                        <input
                            type="text"
                            value={section}
                            onChange={e => setSection(e.target.value)}
                            className="flex-1 min-w-[160px] px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                            placeholder="Section"
                        />
                        <input
                            type="text"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                            className="flex-1 min-w-[160px] px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                            placeholder="Subject"
                        />
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="flex-1 min-w-[160px] px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-700 focus:border-transparent backdrop-blur-sm bg-white/50 transition-all duration-200"
                            placeholder="Select Date"
                        />
                        <button 
                            className="flex-1 min-w-[160px] bg-gradient-to-r from-gray-800 to-gray-600 text-white py-3 px-4 rounded-lg font-medium hover:from-black hover:to-gray-800 focus:ring-2 focus:ring-gray-700 focus:ring-offset-2 transition-all duration-200"
                            onClick={handleSearch}
                        >
                            Search
                        </button>
                    </div>
                    <div className="w-full mt-4">
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">Attendance List</h2>
                        <div className="w-full bg-white/60 rounded-lg p-4 text-gray-600 text-center border border-gray-200">
                            {search ? (
                                <span>Showing attendance for <b>{search.course || '...'}</b> - <b>{search.section || '...'}</b> - <b>{search.subject || '...'}</b> on <b>{search.date || '...'}</b></span>
                            ) : (
                                'No attendance records found for the selected course, section, subject, and date.'
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}