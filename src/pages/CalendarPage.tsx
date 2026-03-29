import { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  Globe, 
  Link2,
  X,
  Trash2,
  Repeat,
  Palette
} from 'lucide-react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  setYear,
  getYear
} from 'date-fns';
import { cn } from '../lib/utils';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  deleteDoc, 
  doc,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarEvent {
  id?: string;
  title: string;
  date: Timestamp;
  time: string;
  type: 'Focus' | 'Flow' | 'Recovery' | 'Meeting';
  color: string;
  isRecurring: boolean;
  intensity: number; // 0-100
  stressLevel: number; // 0-100
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: '',
    time: '09:00',
    type: 'Focus',
    color: '#8B5CF6',
    isRecurring: false,
    intensity: 50,
    stressLevel: 30
  });
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const years = Array.from({ length: 2030 - 1900 + 1 }, (_, i) => 1900 + i);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'calendarEvents'),
      where('userId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const evts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CalendarEvent[];
      setEvents(evts);
    });

    return () => unsubscribe();
  }, []);

  const handleAddEvent = async () => {
    if (!auth.currentUser || !selectedDate || !newEvent.title) return;

    try {
      await addDoc(collection(db, 'calendarEvents'), {
        ...newEvent,
        userId: auth.currentUser.uid,
        date: Timestamp.fromDate(selectedDate)
      });
      setIsModalOpen(false);
      setNewEvent({
        title: '',
        time: '09:00',
        type: 'Focus',
        color: '#8B5CF6',
        isRecurring: false,
        intensity: 50,
        stressLevel: 30
      });
    } catch (error) {
      console.error("Error adding event:", error);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Delete this event?')) return;
    try {
      await deleteDoc(doc(db, 'calendarEvents', id));
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h3 className="text-2xl font-bold text-white">
            {format(currentDate, 'MMMM yyyy')}
          </h3>
          <select 
            value={getYear(currentDate)}
            onChange={(e) => setCurrentDate(setYear(currentDate, parseInt(e.target.value)))}
            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-sm outline-none focus:border-neural-purple"
          >
            {years.map(year => (
              <option key={year} value={year} className="bg-background text-white">{year}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-2 hover:bg-white/5 rounded-lg border border-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-2 hover:bg-white/5 rounded-lg border border-white/10 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-[10px] font-bold text-white/40 uppercase tracking-widest py-2">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, 'd');
        const cloneDay = day;
        const dayEvents = events.filter(e => isSameDay(e.date.toDate(), cloneDay));

        days.push(
          <div
            key={day.toString()}
            onClick={() => {
              setSelectedDate(cloneDay);
              setIsModalOpen(true);
            }}
            className={cn(
              "bg-background/20 p-2 h-24 md:h-32 border border-white/5 relative group cursor-pointer hover:bg-white/5 transition-all",
              !isSameMonth(day, monthStart) ? "opacity-20" : "",
              isSameDay(day, new Date()) ? "bg-neural-purple/5 border-neural-purple/20" : ""
            )}
          >
            <span className={cn(
              "text-xs font-bold",
              isSameDay(day, new Date()) ? "text-neural-purple" : "text-white/60"
            )}>{formattedDate}</span>
            
            <div className="mt-1 space-y-1 overflow-y-auto max-h-[calc(100%-1.5rem)] no-scrollbar">
              {dayEvents.map((event, idx) => (
                <div 
                  key={event.id || idx}
                  style={{ backgroundColor: `${event.color}20`, borderColor: `${event.color}40`, color: event.color }}
                  className="px-1.5 py-0.5 rounded border text-[8px] md:text-[10px] font-bold truncate flex items-center justify-between group/event"
                >
                  <span className="flex items-center gap-1 truncate">
                    {event.isRecurring && <Repeat className="w-2 h-2" />}
                    {event.time} {event.title}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEvent(event.id!);
                    }}
                    className="opacity-0 group-hover/event:opacity-100 hover:text-red-500 transition-opacity"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="border border-white/10 rounded-2xl overflow-hidden">{rows}</div>;
  };

  return (
    <div className="space-y-8 pb-20 px-4 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Focus Calendar</h1>
          <p className="text-white/60">Schedule and track your deep work sessions from 1900 to 2030.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={() => {
              setSelectedDate(new Date());
              setIsModalOpen(true);
            }}
            className="px-6 py-3 bg-neural-purple text-white font-bold rounded-xl flex items-center gap-2 glow-purple hover:scale-105 transition-transform w-full md:w-auto justify-center"
          >
            <Plus className="w-4 h-4" /> Schedule Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 glass-card p-4 md:p-8">
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold">Upcoming Sessions</h3>
          <div className="space-y-4">
            {events
              .filter(e => e.date.toDate() >= new Date())
              .sort((a, b) => a.date.toMillis() - b.date.toMillis())
              .slice(0, 5)
              .map((event, i) => (
                <div key={event.id || i} className="glass-card p-4 flex items-center gap-4 group hover:border-white/20 transition-all">
                  <div 
                    className="w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0"
                    style={{ backgroundColor: `${event.color}10` }}
                  >
                    <Clock className="w-4 h-4 mb-1" style={{ color: event.color }} />
                    <span className="text-[8px] font-bold uppercase" style={{ color: event.color }}>
                      {format(event.date.toDate(), 'MMM d')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold truncate">{event.title}</h4>
                    <p className="text-[10px] text-white/40">{event.time} • {event.type}</p>
                  </div>
                  <button 
                    onClick={() => handleDeleteEvent(event.id!)}
                    className="p-2 text-white/20 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            {events.length === 0 && (
              <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl">
                <CalendarIcon className="w-8 h-8 text-white/10 mx-auto mb-2" />
                <p className="text-xs text-white/20">No sessions scheduled</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 space-y-6 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Schedule Session</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Session Title</label>
                  <input 
                    type="text" 
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                    placeholder="e.g. Deep Focus Alpha"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-neural-purple transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Time</label>
                    <input 
                      type="time" 
                      value={newEvent.time}
                      onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-neural-purple transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Type</label>
                    <select 
                      value={newEvent.type}
                      onChange={(e) => setNewEvent({...newEvent, type: e.target.value as any})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-neural-purple transition-all"
                    >
                      <option value="Focus">Focus</option>
                      <option value="Flow">Flow</option>
                      <option value="Recovery">Recovery</option>
                      <option value="Meeting">Meeting</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Color Theme</label>
                  <div className="flex flex-wrap gap-3">
                    {['#8B5CF6', '#3B82F6', '#EC4899', '#10B981', '#F59E0B', '#EF4444'].map(color => (
                      <button 
                        key={color}
                        onClick={() => setNewEvent({...newEvent, color})}
                        className={cn(
                          "w-8 h-8 rounded-full border-2 transition-all",
                          newEvent.color === color ? "border-white scale-110" : "border-transparent hover:scale-105"
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Intensity ({newEvent.intensity}%)</label>
                    <input 
                      type="range" 
                      min="0" max="100"
                      value={newEvent.intensity}
                      onChange={(e) => setNewEvent({...newEvent, intensity: parseInt(e.target.value)})}
                      className="w-full accent-neural-purple"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Stress Level ({newEvent.stressLevel}%)</label>
                    <input 
                      type="range" 
                      min="0" max="100"
                      value={newEvent.stressLevel}
                      onChange={(e) => setNewEvent({...newEvent, stressLevel: parseInt(e.target.value)})}
                      className="w-full accent-neural-pink"
                    />
                  </div>
                </div>

                <button 
                  onClick={() => setNewEvent({...newEvent, isRecurring: !newEvent.isRecurring})}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border transition-all text-xs font-bold",
                    newEvent.isRecurring ? "bg-neural-purple/20 border-neural-purple text-neural-purple" : "bg-white/5 border-white/10 text-white/40"
                  )}
                >
                  <Repeat className="w-4 h-4" /> {newEvent.isRecurring ? 'Recurring Weekly' : 'One-time Event'}
                </button>
              </div>

              <button 
                onClick={handleAddEvent}
                className="w-full py-4 bg-white text-black font-bold rounded-xl hover:scale-[1.02] active:scale-95 transition-all"
              >
                Schedule Session
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

