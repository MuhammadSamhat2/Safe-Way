
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Users, 
  Settings, 
  Bell, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Navigation,
  Clock,
  Battery,
  Bus,
  Map as MapIcon,
  Coffee,
  Plus,
  Home,
  ChevronLeft,
  Calendar,
  Activity
} from 'lucide-react';
import { Student, StudentStatus, Trip, TripStop } from './types';
import { getSafetyTips } from './services/geminiService';

const MOCK_STUDENTS: Student[] = [
  { id: '1', name: 'יוני א.', status: StudentStatus.SAFE, battery: 85, distance: 2, lastSeen: 'עכשיו', lat: 32.0853, lng: 34.7818 },
  { id: '2', name: 'מאיה ל.', status: StudentStatus.SAFE, battery: 92, distance: 5, lastSeen: 'עכשיו', lat: 32.0855, lng: 34.7819 },
  { id: '3', name: 'נועם כ.', status: StudentStatus.WARNING, battery: 45, distance: 15, lastSeen: 'לפני דקה', lat: 32.0860, lng: 34.7825 },
  { id: '4', name: 'ליאן ש.', status: StudentStatus.SAFE, battery: 78, distance: 3, lastSeen: 'עכשיו', lat: 32.0852, lng: 34.7817 },
  { id: '5', name: 'עומר ר.', status: StudentStatus.SAFE, battery: 64, distance: 8, lastSeen: 'עכשיו', lat: 32.0854, lng: 34.7820 },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'monitor' | 'students' | 'plan'>('home');
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [safetyTips, setSafetyTips] = useState<any[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [trips, setTrips] = useState<Trip[]>([
    {
      id: 't1',
      name: 'טיול שנתי - נחל כזיב',
      destination: 'נחל כזיב',
      active: true,
      stops: [
        { id: 's1', type: 'bus', name: 'חניה עליונה', time: '08:30' },
        { id: 's2', type: 'site', name: 'מבצר מונפורט', time: '10:00' },
        { id: 's3', type: 'food', name: 'חניון זיתים', time: '13:00' },
      ]
    },
    {
      id: 't2',
      name: 'סיור מוזיאון המדע',
      destination: 'ירושלים',
      active: false,
      stops: []
    }
  ]);
  const [selectedTripId, setSelectedTripId] = useState<string>('t1');

  const currentTrip = trips.find(t => t.id === selectedTripId) || trips[0];

  useEffect(() => {
    const fetchTips = async () => {
      if (currentTrip) {
        const tips = await getSafetyTips(currentTrip.destination);
        setSafetyTips(tips);
      }
    };
    fetchTips();
  }, [currentTrip?.destination]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStudents(prev => prev.map(s => {
        if (Math.random() > 0.95) {
          const newStatus = Math.random() > 0.8 ? StudentStatus.MISSING : StudentStatus.WARNING;
          if (newStatus === StudentStatus.MISSING) setIsAlertOpen(true);
          return { ...s, distance: s.distance + 10, status: newStatus };
        }
        return s;
      }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleResolveAlert = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: StudentStatus.SAFE, distance: 2 } : s));
    setIsAlertOpen(false);
  };

  const handleStartTrip = (id: string) => {
    setSelectedTripId(id);
    setActiveTab('monitor');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-['Heebo']">
      <header className="bg-white border-b sticky top-0 z-40 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="font-bold text-xl leading-tight">דרך בטוחה</h1>
            <p className="text-xs text-slate-500 font-medium">Safe Way - Rima's Project</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Bell className="text-slate-400 cursor-pointer hover:text-slate-600 transition" />
            {students.some(s => s.status !== StudentStatus.SAFE) && (
              <span className="absolute -top-1 -right-1 bg-red-500 w-3 h-3 rounded-full border-2 border-white"></span>
            )}
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border">
            <img src="https://picsum.photos/seed/teacher/100/100" alt="User" />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24">
        {activeTab === 'home' && <HomeView trips={trips} students={students} onStartTrip={handleStartTrip} onManageStudents={() => setActiveTab('students')} />}
        {activeTab === 'monitor' && <DashboardView students={students} trip={currentTrip} tips={safetyTips} onNavigate={() => setActiveTab('students')} />}
        {activeTab === 'students' && <StudentsListView students={students} onResolve={handleResolveAlert} />}
        {activeTab === 'plan' && <TripPlanView trip={currentTrip} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t px-4 py-3 flex justify-around items-center shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-40">
        <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home size={24}/>} label="ראשי" />
        <NavButton active={activeTab === 'monitor'} onClick={() => setActiveTab('monitor')} icon={<Activity size={24}/>} label="ניטור" />
        <NavButton active={activeTab === 'students'} onClick={() => setActiveTab('students')} icon={<Users size={24}/>} label="תלמידים" />
        <NavButton active={activeTab === 'plan'} onClick={() => setActiveTab('plan')} icon={<Settings size={24}/>} label="ניהול" />
      </nav>

      {isAlertOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="bg-red-100 text-red-600 p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <AlertTriangle size={48} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">התראת מרחק!</h2>
            <p className="text-slate-600 mb-6 text-lg">
              התלמיד <span className="font-bold text-red-600">נועם כ.</span> התרחק מעבר לטווח המותר.
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={() => handleResolveAlert('3')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95">
                <Navigation size={20} /> נווט אל התלמיד
              </button>
              <button onClick={() => setIsAlertOpen(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-4 rounded-2xl transition"> התעלם </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const HomeView: React.FC<{ trips: Trip[], students: Student[], onStartTrip: (id: string) => void, onManageStudents: () => void }> = ({ trips, students, onStartTrip, onManageStudents }) => {
  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900">שלום, המורה</h2>
          <p className="text-slate-500">מה נרצה לעשות היום?</p>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4">
        <button className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-100 flex items-center justify-between group transition-all hover:scale-[1.02] active:scale-95">
          <div className="text-right">
            <h3 className="text-xl font-bold">הוספת טיול חדש</h3>
            <p className="text-blue-100 text-sm">הגדרת מסלול, זמנים וצמידים</p>
          </div>
          <div className="bg-white/20 p-4 rounded-2xl group-hover:rotate-90 transition-transform">
            <Plus size={32} />
          </div>
        </button>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Calendar size={20} className="text-blue-600" />
            טיולים פעילים וקרובים
          </h3>
        </div>
        <div className="space-y-3">
          {trips.map(trip => (
            <div key={trip.id} onClick={() => onStartTrip(trip.id)} className="bg-white border p-4 rounded-3xl shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-300 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${trip.active ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                  {trip.active ? <Activity size={24} /> : <Clock size={24} />}
                </div>
                <div>
                  <h4 className="font-bold">{trip.name}</h4>
                  <p className="text-xs text-slate-500">{trip.destination} • {trip.active ? 'פעיל כעת' : 'מתוכנן'}</p>
                </div>
              </div>
              <ChevronLeft className="text-slate-300" />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Users size={20} className="text-blue-600" />
            ניהול תלמידים
          </h3>
        </div>
        <div onClick={onManageStudents} className="bg-white border p-6 rounded-3xl shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-300 transition-colors">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3 space-x-reverse">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                  <img src={`https://picsum.photos/seed/std${i}/50/50`} alt="" />
                </div>
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                +21
              </div>
            </div>
            <div>
              <h4 className="font-bold">מאגר תלמידים</h4>
              <p className="text-xs text-slate-500">24 תלמידים רשומים במערכת</p>
            </div>
          </div>
          <ChevronLeft className="text-slate-300" />
        </div>
      </section>
    </div>
  );
};

const DashboardView: React.FC<{ students: Student[], trip: Trip, tips: any[], onNavigate: () => void }> = ({ students, trip, tips, onNavigate }) => {
  const missingCount = students.filter(s => s.status !== StudentStatus.SAFE).length;

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-left duration-300">
      <section className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="bg-white/20 text-white text-[10px] px-2 py-1 rounded-full uppercase tracking-wider font-semibold">ניטור פעיל</span>
              <h2 className="text-2xl font-black mt-1">{trip.name}</h2>
            </div>
            <div className="bg-green-400/20 p-2 rounded-full border border-green-400/40">
              <CheckCircle2 size={24} className="text-green-300" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-blue-100 text-sm mb-6">
            <MapPin size={14} />
            <span>{trip.destination} • 24 תלמידים</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-md border border-white/10">
              <p className="text-[10px] text-blue-100">סטטוס קבוצתי</p>
              <p className="text-lg font-bold">{missingCount === 0 ? 'תקין' : `${missingCount} חריגות`}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-md border border-white/10">
              <p className="text-[10px] text-blue-100">סוללה ממוצעת</p>
              <p className="text-lg font-bold">78%</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg">תצוגת מפה חיה</h3>
          <span className="text-blue-600 text-xs font-bold flex items-center gap-1">
             <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping"></div>
             שידור חי
          </span>
        </div>
        <div className="aspect-video bg-slate-200 rounded-3xl relative overflow-hidden border-2 border-white shadow-inner">
          <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/map/800/600')] bg-cover opacity-20 grayscale"></div>
          <div className="relative w-full h-full">
            {students.map((s, idx) => (
               <div 
                key={s.id} 
                className={`absolute w-3.5 h-3.5 rounded-full border border-white transition-all duration-1000 flex items-center justify-center
                  ${s.status === StudentStatus.SAFE ? 'bg-green-500' : s.status === StudentStatus.WARNING ? 'bg-yellow-500 scale-125' : 'bg-red-500 scale-150 animate-bounce'}`}
                style={{
                  top: `${45 + (Math.sin(idx * 1.5) * 15)}%`,
                  left: `${45 + (Math.cos(idx * 1.5) * 15)}%`
                }}
              >
                {s.status === StudentStatus.MISSING && <div className="absolute -top-6 whitespace-nowrap bg-red-600 text-white text-[8px] px-1 rounded shadow-sm">{s.name}</div>}
              </div>
            ))}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-blue-600/20 rounded-full border border-blue-600 border-dashed flex items-center justify-center">
               <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
         <h3 className="font-bold text-lg">טיפים לבטיחות מבוססי AI</h3>
         <div className="space-y-3">
            {tips.length > 0 ? tips.map((tip, i) => (
               <div key={i} className="bg-white p-4 rounded-2xl border flex gap-3 shadow-sm hover:border-blue-100 transition-colors">
                  <div className="bg-amber-100 text-amber-600 p-2 rounded-xl h-fit">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">{tip.importance}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{tip.tip}</p>
                  </div>
               </div>
            )) : (
              <div className="animate-pulse flex space-x-4 p-4 bg-white rounded-2xl border">
                <div className="rounded-full bg-slate-200 h-10 w-10"></div>
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-2 bg-slate-200 rounded"></div>
                  <div className="h-2 bg-slate-200 rounded w-5/6"></div>
                </div>
              </div>
            )}
         </div>
      </section>
    </div>
  );
};

const StudentsListView: React.FC<{ students: Student[], onResolve: (id: string) => void }> = ({ students, onResolve }) => {
  return (
    <div className="p-4 space-y-4 animate-in slide-in-from-right duration-300">
       <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black">רשימת תלמידים</h2>
          <div className="bg-white p-2 rounded-xl border">
            <Search size={20} className="text-slate-400" />
          </div>
       </div>

       <div className="space-y-3">
          {students.map(student => (
            <div key={student.id} className={`bg-white p-4 rounded-3xl border transition-all ${student.status === StudentStatus.MISSING ? 'border-red-500 shadow-lg shadow-red-50 bg-red-50' : 'border-slate-100 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                   <div className="relative">
                    <img src={`https://picsum.photos/seed/${student.id}/100/100`} className="w-12 h-12 rounded-2xl object-cover border" alt={student.name} />
                    <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${student.status === StudentStatus.SAFE ? 'bg-green-500' : student.status === StudentStatus.WARNING ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                   </div>
                   <div>
                      <h3 className="font-bold text-md">{student.name}</h3>
                      <p className="text-[10px] text-slate-500">נראה לאחרונה: {student.lastSeen}</p>
                   </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-slate-400 mb-1">
                    <Battery size={12} />
                    <span className="text-[10px] font-bold">{student.battery}%</span>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${student.status === StudentStatus.SAFE ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {student.status === StudentStatus.SAFE ? 'בטווח' : 'מחוץ לטווח'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${student.status === StudentStatus.SAFE ? 'bg-slate-100 text-slate-600' : 'bg-blue-600 text-white'}`}
                  onClick={() => student.status !== StudentStatus.SAFE && onResolve(student.id)}
                >
                  <Navigation size={14} />
                  ניווט לצמיד
                </button>
                <button className="w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-600 rounded-xl">
                  <Bell size={16} />
                </button>
              </div>
            </div>
          ))}
       </div>
    </div>
  );
};

const TripPlanView: React.FC<{ trip: Trip }> = ({ trip }) => {
  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-bottom duration-300">
       <h2 className="text-2xl font-black">הגדרות וניהול</h2>

       <section className="bg-white rounded-3xl p-6 border shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 text-blue-600 p-2 rounded-xl">
              <MapIcon size={24} />
            </div>
            <div>
              <h3 className="font-bold">פרטי הטיול</h3>
              <p className="text-sm text-slate-500">{trip.name} • {trip.destination}</p>
            </div>
          </div>

          <div className="space-y-6 relative border-r-2 border-slate-100 pr-6 mr-3">
            {trip.stops.map((stop) => (
              <div key={stop.id} className="relative flex items-center gap-4">
                <div className="absolute -right-[33px] w-4 h-4 rounded-full bg-white border-2 border-blue-600 z-10"></div>
                <div className="flex-1 bg-slate-50 p-3 rounded-2xl border border-slate-100 flex justify-between items-center">
                   <div>
                     <h4 className="font-bold text-sm">{stop.name}</h4>
                     <p className="text-[10px] text-slate-400">{stop.type === 'bus' ? 'תחנת אוטובוס' : stop.type === 'site' ? 'אתר ביקור' : 'תחנת אוכל'}</p>
                   </div>
                   <div className="flex items-center gap-1 text-slate-500 bg-white px-2 py-1 rounded-lg border text-[10px] font-bold">
                     <Clock size={10} /> {stop.time}
                   </div>
                </div>
              </div>
            ))}
            <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition">
               <Plus size={16} /> הוסף נקודת עצירה
            </button>
          </div>
       </section>

       <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-4 rounded-3xl border shadow-sm text-center">
             <Users size={24} className="mx-auto mb-2 text-blue-600" />
             <h4 className="font-bold text-sm">סנכרון צמידים</h4>
             <p className="text-[10px] text-slate-500">24/24 מחוברים</p>
          </div>
          <div className="bg-white p-4 rounded-3xl border shadow-sm text-center">
             <Activity size={24} className="mx-auto mb-2 text-blue-600" />
             <h4 className="font-bold text-sm">הגדרות התראה</h4>
             <p className="text-[10px] text-slate-500">30 מ' רדיוס</p>
          </div>
       </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all duration-300 flex-1 ${active ? 'text-blue-600' : 'text-slate-400'}`}
  >
    <div className={`p-2 rounded-xl transition-colors ${active ? 'bg-blue-50' : ''}`}>
      {icon}
    </div>
    <span className={`text-[10px] font-bold ${active ? 'opacity-100' : 'opacity-70'}`}>{label}</span>
  </button>
);

export default App;
