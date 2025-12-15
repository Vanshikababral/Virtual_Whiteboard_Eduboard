import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTrash, faPlus, faChalkboardUser, faGraduationCap, 
  faSearch, faBell, faUser, faClock, faCalendarAlt, 
  faChartPie, faCamera, faPen, faTimes
} from '@fortawesome/free-solid-svg-icons';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // UI States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); 
  const [showNotifications, setShowNotifications] = useState(false);

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  
  // Inputs
  const [inputName, setInputName] = useState('');
  const [inputCode, setInputCode] = useState('');

  const navigate = useNavigate();

  // --- INITIAL FETCH ---
  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/me', { withCredentials: true });
      if (res.data.success && res.data.data?.user) { 
        const currentUser = { ...res.data.data.user, role: res.data.data.user.role.toLowerCase() };
        setUser(currentUser);
        fetchRooms(); 
        fetchUpcoming();
      } else {
        navigate('/login');
      }
    } catch (err) {
      navigate('/login');
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/rooms/my-rooms`, { withCredentials: true });
      setRooms(res.data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchUpcoming = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/schedule/upcoming', { withCredentials: true });
      setUpcomingClasses(res.data.data || []);
    } catch (err) { console.error("Error fetching schedule", err); }
  };

  // --- ACTIONS ---
  const createRoom = async () => {
    if (!inputName.trim()) return toast.error('Enter class name');
    try {
      const res = await axios.post('http://localhost:5000/api/rooms', { name: inputName.trim() }, { withCredentials: true });
      setRooms([res.data.data, ...rooms]);
      toast.success('Class created!');
      setShowCreateModal(false);
      setInputName('');
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const joinRoom = async () => {
    if (!inputCode.trim()) return toast.error('Enter code');
    try {
      const res = await axios.post(`http://localhost:5000/api/rooms/join/${inputCode.trim().toUpperCase()}`, {}, { withCredentials: true });
      toast.success('Joined successfully!');
      const newRoom = res.data.data;
      if (!rooms.find(r => r._id === newRoom._id)) {
          setRooms([newRoom, ...rooms]);
      }
      setShowJoinModal(false);
      setInputCode('');
      navigate(`/room/${newRoom.code}`);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to join'); }
  };

  const deleteRoom = async (id, name) => {
    if(!window.confirm(`Delete ${name}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/rooms/${id}`, { withCredentials: true });
      setRooms(rooms.filter(r => r._id !== id));
      toast.success('Deleted');
    } catch(err) { toast.error('Failed delete'); }
  };

  const handleScheduleClass = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const res = await axios.post('http://localhost:5000/api/schedule', data, { withCredentials: true });
        setUpcomingClasses([...upcomingClasses, res.data.data].sort((a,b) => new Date(a.startTime) - new Date(b.startTime)));
        toast.success("Class Scheduled!");
        setShowScheduleModal(false);
    } catch (err) { toast.error("Failed to schedule"); }
  };

  const handleProfileUpdate = (updatedUser) => {
      setUser(updatedUser);
      toast.success("Profile Updated!");
      setShowProfileModal(false);
  };

  // --- FILTERS ---
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          room.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterType === 'teaching') return matchesSearch && room.createdBy === user._id;
    if (filterType === 'enrolled') return matchesSearch && room.createdBy !== user._id;
    return matchesSearch;
  });

  const stats = {
      total: rooms.length,
      teaching: rooms.filter(r => r.createdBy === user?._id).length,
      enrolled: rooms.filter(r => r.createdBy !== user?._id).length
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-400">Loading...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans text-gray-900">
      
      {/* HEADER */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-200/50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200 group-hover:scale-105 transition-transform">CB</div>
              <span className="font-extrabold text-xl tracking-tight text-gray-800 group-hover:text-blue-600 transition-colors">ClassBoard</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-6">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-full hover:bg-blue-50"
              >
                 <FontAwesomeIcon icon={faBell} className="text-lg" />
              </button>

              <div className="h-8 w-[1px] bg-gray-200 hidden sm:block"></div>

              <button 
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-3 hover:bg-gray-100/50 px-2 py-1.5 pr-4 rounded-full border border-transparent hover:border-gray-200 transition-all"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gray-200 to-gray-300 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center text-gray-600 font-bold">
                    {user.avatar ? (
                        <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        user.name.charAt(0).toUpperCase()
                    )}
                </div>
                <div className="text-right hidden sm:block">
                    <div className="text-sm font-bold text-gray-800 leading-tight">{user.name}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{user.role}</div>
                </div>
              </button>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-grow max-w-7xl mx-auto w-full py-8 px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-3 space-y-8">
            
            {/* Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
               <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name.split(' ')[0]}! 👋</h1>
                    <p className="text-gray-500 mt-1">Here is what's happening with your classrooms today.</p>
                  </div>
                  <button onClick={() => {
                      axios.post('http://localhost:5000/api/auth/logout', {}, { withCredentials: true });
                      navigate('/');
                  }} className="text-sm text-gray-400 hover:text-red-500 font-medium underline">Sign Out</button>
               </div>
               <div className="grid grid-cols-3 gap-4">
                  <StatCard label="Total Classes" value={stats.total} icon={faChartPie} color="bg-blue-100 text-blue-600" />
                  <StatCard label="Teaching" value={stats.teaching} icon={faChalkboardUser} color="bg-indigo-100 text-indigo-600" />
                  <StatCard label="Enrolled" value={stats.enrolled} icon={faGraduationCap} color="bg-green-100 text-green-600" />
               </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:w-96">
                   <FontAwesomeIcon icon={faSearch} className="absolute left-3 top-3 text-gray-400" />
                   <input 
                      type="text" placeholder="Search classes..." 
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                      value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                   />
                </div>
                <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                   <FilterTab label="All" active={filterType === 'all'} onClick={() => setFilterType('all')} />
                   <FilterTab label="Teaching" active={filterType === 'teaching'} onClick={() => setFilterType('teaching')} />
                   <FilterTab label="Enrolled" active={filterType === 'enrolled'} onClick={() => setFilterType('enrolled')} />
                </div>
            </div>

            {/* Rooms Grid */}
            <div>
               {filteredRooms.length === 0 ? (
                 <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300 text-2xl"><FontAwesomeIcon icon={faSearch} /></div>
                    <h3 className="text-gray-900 font-medium">No classes found</h3>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredRooms.map(room => (
                      <div key={room._id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all overflow-hidden group">
                         <div className="h-3 w-full bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                         <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                               <h3 className="font-bold text-lg text-gray-900 truncate pr-4">{room.name}</h3>
                               {room.createdBy === user._id ? (
                                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">Owner</span>
                               ) : (
                                  <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">Student</span>
                               )}
                            </div>
                            <p className="text-gray-500 text-xs mb-6 flex items-center gap-1">
                               <FontAwesomeIcon icon={faUser} className="text-gray-300"/> 
                               Created by {room.createdBy === user._id ? 'You' : 'Teacher'}
                            </p>
                            <div className="bg-gray-50 rounded-lg p-3 mb-6 flex justify-between items-center border border-gray-100">
                               <span className="text-xs text-gray-500 font-medium">CODE</span>
                               <span className="font-mono text-gray-900 font-bold bg-white px-2 py-0.5 rounded border border-gray-200 text-sm select-all">{room.code}</span>
                            </div>
                            <div className="flex gap-3">
                               <button onClick={() => navigate(`/room/${room.code}`)} className="flex-1 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">Open Classroom</button>
                               {room.createdBy === user._id && (
                                  <button onClick={(e) => { e.stopPropagation(); deleteRoom(room._id, room.name); }} className="px-3 rounded-lg border border-gray-200 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:border-red-100 transition-colors">
                                     <FontAwesomeIcon icon={faTrash} />
                                  </button>
                               )}
                            </div>
                         </div>
                      </div>
                    ))}
                 </div>
               )}
            </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
            
            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
               <h2 className="font-bold text-lg mb-4">Quick Actions</h2>
               <div className="space-y-3">
                  {user.role === 'teacher' && (
                    <>
                        <button onClick={() => setShowCreateModal(true)} className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl flex items-center px-4 gap-3 transition-all font-medium backdrop-blur-sm">
                           <div className="w-8 h-8 rounded-full bg-white text-blue-600 flex items-center justify-center text-sm"><FontAwesomeIcon icon={faPlus} /></div> Create Class
                        </button>
                        <button onClick={() => setShowScheduleModal(true)} className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl flex items-center px-4 gap-3 transition-all font-medium backdrop-blur-sm">
                           <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm"><FontAwesomeIcon icon={faClock} /></div> Schedule Session
                        </button>
                    </>
                  )}
                  <button onClick={() => setShowJoinModal(true)} className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl flex items-center px-4 gap-3 transition-all font-medium backdrop-blur-sm">
                     <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm"><FontAwesomeIcon icon={faChalkboardUser} /></div> Join Class
                  </button>
               </div>
            </div>

            {/* Upcoming Schedule */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
               <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                 <FontAwesomeIcon icon={faCalendarAlt} className="text-blue-500"/> Upcoming
               </h2>
               <div className="space-y-4">
                  {upcomingClasses.length === 0 ? (
                      <div className="text-center py-6 text-gray-400 text-sm">No upcoming classes.</div>
                  ) : (
                      upcomingClasses
                        // FIX: Filter out null rooms to prevent crash
                        .filter(schedule => schedule.room)
                        .map(schedule => {
                          const dateObj = new Date(schedule.startTime);
                          const month = dateObj.toLocaleString('default', { month: 'short' });
                          const day = dateObj.getDate();
                          const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                          return (
                              <div key={schedule._id} className="flex gap-3 items-start p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer group" onClick={() => navigate(`/room/${schedule.room.code}`)}>
                                 <div className="flex flex-col items-center min-w-[3rem] bg-blue-50 text-blue-600 rounded-lg p-1 group-hover:bg-blue-100 transition-colors">
                                    <span className="text-[10px] font-bold uppercase">{month}</span>
                                    <span className="text-lg font-bold leading-none">{day}</span>
                                 </div>
                                 <div className="overflow-hidden">
                                    <h4 className="font-bold text-gray-800 text-sm truncate">{schedule.topic}</h4>
                                    <p className="text-xs text-gray-500 mt-0.5 truncate">{schedule.room.name}</p>
                                    <p className="text-[10px] font-bold text-blue-500 mt-1 flex items-center gap-1">
                                      <FontAwesomeIcon icon={faClock} /> {time}
                                    </p>
                                 </div>
                              </div>
                          );
                      })
                  )}
               </div>
            </div>
        </div>
      </main>

      {/* --- DASHBOARD FOOTER --- */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} ClassBoard Inc. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link to="/privacy" className="hover:text-gray-900 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-900 transition-colors">Terms of Service</Link>
            <a href="mailto:support@classboard.com" className="hover:text-gray-900 transition-colors">Help & Support</a>
          </div>
        </div>
      </footer>

      {/* --- MODALS --- */}
      {showCreateModal && (
        <Modal title="Create New Class" onClose={() => setShowCreateModal(false)}>
           <input autoFocus type="text" placeholder="e.g. Advanced Physics" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 outline-none mb-6" value={inputName} onChange={e => setInputName(e.target.value)} />
           <div className="flex gap-3 justify-end">
             <button onClick={() => setShowCreateModal(false)} className="px-5 py-2.5 text-gray-600 rounded-lg">Cancel</button>
             <button onClick={createRoom} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg">Create</button>
           </div>
        </Modal>
      )}

      {showJoinModal && (
        <Modal title="Join Class" onClose={() => setShowJoinModal(false)}>
           <input autoFocus type="text" placeholder="e.g. X7Y2Z9" maxLength={6} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-indigo-500 outline-none mb-6 text-center text-2xl uppercase" value={inputCode} onChange={e => setInputCode(e.target.value.toUpperCase())} />
           <div className="flex gap-3 justify-end">
             <button onClick={() => setShowJoinModal(false)} className="px-5 py-2.5 text-gray-600 rounded-lg">Cancel</button>
             <button onClick={joinRoom} className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg">Join</button>
           </div>
        </Modal>
      )}

      {showScheduleModal && (
        <Modal title="Schedule a Class" onClose={() => setShowScheduleModal(false)}>
           <form onSubmit={handleScheduleClass} className="space-y-4">
              <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Room</label>
                  <select name="roomId" required className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none bg-white">
                      {rooms.filter(r => r.createdBy === user._id).map(r => (
                          <option key={r._id} value={r._id}>{r.name}</option>
                      ))}
                  </select>
              </div>
              <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Topic</label>
                  <input type="text" name="topic" required placeholder="e.g. Thermodynamics Ch. 4" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                  <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date</label>
                      <input type="date" name="date" required className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none"/>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Time</label>
                      <input type="time" name="time" required className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none"/>
                  </div>
              </div>
              <div className="pt-2 flex gap-3">
                 <button type="button" onClick={() => setShowScheduleModal(false)} className="flex-1 py-2.5 text-gray-600 rounded-lg">Cancel</button>
                 <button type="submit" className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg">Schedule</button>
              </div>
           </form>
        </Modal>
      )}

      {showProfileModal && (
        <ProfileModal user={user} onClose={() => setShowProfileModal(false)} onUpdate={handleProfileUpdate} />
      )}

    </div>
  );
}

// --- SUB COMPONENTS ---

function ProfileModal({ user, onClose, onUpdate }) {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ name: user.name, bio: user.bio || 'ClassBoard Member', phone: user.phone || '' });
    const [previewImage, setPreviewImage] = useState(user.avatar || null);
    const [fileToUpload, setFileToUpload] = useState(null);
    const fileInputRef = useRef(null);
    const [saving, setSaving] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileToUpload(file);
            const reader = new FileReader();
            reader.onloadend = () => setPreviewImage(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        const data = new FormData();
        data.append('name', formData.name);
        data.append('bio', formData.bio);
        data.append('phone', formData.phone);
        if (fileToUpload) data.append('avatar', fileToUpload);

        try {
            const res = await axios.put('http://localhost:5000/api/auth/update-profile', data, { withCredentials: true, headers: { 'Content-Type': 'multipart/form-data' } });
            onUpdate(res.data.data);
            setIsEditing(false);
        } catch (err) { toast.error('Failed to update profile'); } finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Profile' : 'My Profile'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><FontAwesomeIcon icon={faTimes}/></button>
                </div>
                <div className="flex flex-col items-center mb-6 relative">
                    <div className="relative group">
                        <div className="w-24 h-24 rounded-full bg-gray-100 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center">
                            {previewImage ? <img src={previewImage} alt="Profile" className="w-full h-full object-cover" /> : <span className="text-3xl font-bold text-gray-400">{user.name.charAt(0).toUpperCase()}</span>}
                        </div>
                        {isEditing && (
                            <button onClick={() => fileInputRef.current.click()} className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-blue-700">
                                <FontAwesomeIcon icon={faCamera} className="text-xs" />
                            </button>
                        )}
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                    </div>
                    {!isEditing && <><h3 className="text-xl font-bold text-gray-900 mt-4">{user.name}</h3><span className="text-sm text-gray-500">{formData.bio}</span></>}
                </div>
                {isEditing ? (
                    <div className="space-y-4">
                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none" /></div>
                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Bio</label><input type="text" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none" /></div>
                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label><input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none" /></div>
                        <div className="flex gap-3 mt-6"><button onClick={() => setIsEditing(false)} className="flex-1 py-2 text-gray-600 rounded-lg">Cancel</button><button onClick={handleSave} disabled={saving} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">{saving ? 'Saving...' : 'Save Changes'}</button></div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100"><span className="text-xs text-gray-400 font-bold uppercase">Email</span><p className="text-gray-700 font-medium">{user.email}</p></div>
                        {user.phone && <div className="bg-gray-50 p-3 rounded-lg border border-gray-100"><span className="text-xs text-gray-400 font-bold uppercase">Phone</span><p className="text-gray-700 font-medium">{user.phone}</p></div>}
                        <button onClick={() => setIsEditing(true)} className="w-full mt-4 py-2.5 bg-gray-900 text-white font-bold rounded-lg flex items-center justify-center gap-2"><FontAwesomeIcon icon={faPen} className="text-xs" /> Edit Profile</button>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value, icon, color }) {
    return <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-gray-50 border border-gray-100"><div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${color}`}><FontAwesomeIcon icon={icon} /></div><span className="text-2xl font-bold text-gray-900">{value}</span><span className="text-xs text-gray-400 font-medium uppercase">{label}</span></div>;
}

function FilterTab({ label, active, onClick }) {
    return <button onClick={onClick} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>{label}</button>;
}

function Modal({ title, onClose, children }) {
    return <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"><div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl transform scale-100 transition-all"><div className="flex justify-between items-center mb-6"><h3 className="text-xl font-bold text-gray-900">{title}</h3><button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button></div>{children}</div></div>;
}