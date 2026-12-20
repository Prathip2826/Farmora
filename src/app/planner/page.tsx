"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, Trash2, Bell, Calendar, ChevronLeft, ChevronRight, Leaf, Droplets, Scissors, Syringe, Sprout, Tag } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal } from "@/components/ui";
import { useTaskStore } from "@/store";
import type { FarmTask } from "@/types";

const CAT_ICON: Record<string, React.ReactNode> = {
  watering:    <Droplets className="w-4 h-4" />,
  fertilizing: <Leaf className="w-4 h-4" />,
  harvesting:  <Scissors className="w-4 h-4" />,
  spraying:    <Syringe className="w-4 h-4" />,
  sowing:      <Sprout className="w-4 h-4" />,
  custom:      <Tag className="w-4 h-4" />,
};
const CAT_COLOR: Record<string,string> = {
  watering:"#0ea5e9", fertilizing:"#22c55e", harvesting:"#f59e0b",
  spraying:"#ef4444", sowing:"#8b5cf6", custom:"#64748b",
};
const PRIO_COLOR = { low:"#22c55e", medium:"#f59e0b", high:"#ef4444" };

const DAYS_OF_WEEK = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTH_NAMES  = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function getCalendarDays(year: number, month: number) {
  const first   = new Date(year, month, 1).getDay();
  const total   = new Date(year, month+1, 0).getDate();
  const days: (number|null)[] = Array(first).fill(null);
  for(let i=1;i<=total;i++) days.push(i);
  return days;
}

export default function PlannerPage() {
  const { tasks, addTask, toggleTask, deleteTask } = useTaskStore();
  const today    = new Date();
  const [month,  setMonth]   = useState(today.getMonth());
  const [year,   setYear]    = useState(today.getFullYear());
  const [selDate,setSelDate] = useState(today.toISOString().slice(0,10));
  const [adding, setAdding]  = useState(false);
  const [form,   setForm]    = useState<Partial<FarmTask>>({
    category:"watering", priority:"medium", date: selDate, reminder:false,
  });

  const calDays    = getCalendarDays(year, month);
  const taskDates  = new Set(tasks.map(t => t.date));
  const dayTasks   = tasks.filter(t => t.date === selDate).sort((a,b)=>a.completed===b.completed?0:a.completed?1:-1);
  const upcoming   = tasks.filter(t => t.date >= today.toISOString().slice(0,10) && !t.completed)
                         .sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);

  const handleAdd = () => {
    if (!form.title?.trim()) return;
    addTask({ id:Date.now().toString(), completed:false, ...form } as FarmTask);
    setAdding(false);
    setForm({ category:"watering", priority:"medium", date:selDate, reminder:false });
  };

  return (
    <AppShell>
      <Reveal className="mb-6">
        <p className="section-tag mb-1">Task Management</p>
        <h1 className="text-2xl font-bold">Farm Planner</h1>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Calendar */}
        <Reveal className="lg:col-span-4" delay={0.05}>
          <Card className="p-4">
            {/* Month nav */}
            <div className="flex items-center justify-between mb-4">
              <button onClick={()=>{ if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1); }}
                className="btn btn-ghost btn-icon"><ChevronLeft className="w-4 h-4"/></button>
              <h3 className="font-bold">{MONTH_NAMES[month]} {year}</h3>
              <button onClick={()=>{ if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1); }}
                className="btn btn-ghost btn-icon"><ChevronRight className="w-4 h-4"/></button>
            </div>
            {/* Day headers */}
            <div className="grid grid-cols-7 mb-2">
              {DAYS_OF_WEEK.map(d=>(
                <div key={d} className="text-center text-xs font-bold py-1"
                  style={{color:"var(--muted)"}}>{d}</div>
              ))}
            </div>
            {/* Days grid */}
            <div className="grid grid-cols-7 gap-0.5">
              {calDays.map((day,i)=>{
                if(!day) return <div key={i}/>;
                const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
                const isToday  = dateStr===today.toISOString().slice(0,10);
                const isSel    = dateStr===selDate;
                const hasTask  = taskDates.has(dateStr);
                return (
                  <button key={i} onClick={()=>setSelDate(dateStr)}
                    className={`cal-day text-sm relative ${isToday?"today":""} ${isSel&&!isToday?"ring-2 ring-primary/60 bg-[var(--primary-bg)] text-primary":""} ${hasTask&&!isToday?"has-task":""}`}>
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 pt-3 border-t border-theme flex items-center gap-3 text-xs" style={{color:"var(--muted)"}}>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary inline-block"/>Has tasks</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--primary)] inline-block opacity-40"/>Today</span>
            </div>
          </Card>
        </Reveal>

        {/* Day tasks */}
        <Reveal className="lg:col-span-5" delay={0.1}>
          <Card className="p-5 h-full">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold">{new Date(selDate).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</h3>
                <p className="text-xs mt-0.5" style={{color:"var(--muted)"}}>{dayTasks.length} task{dayTasks.length!==1?"s":""}</p>
              </div>
              <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}}
                onClick={()=>{ setAdding(true); setForm(f=>({...f,date:selDate})); }}
                className="btn btn-primary btn-sm">
                <Plus className="w-4 h-4"/> Add Task
              </motion.button>
            </div>

            {/* Add form */}
            <AnimatePresence>
              {adding && (
                <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}
                  className="overflow-hidden mb-4">
                  <div className="card p-4 border border-primary/20 bg-[var(--primary-bg)]">
                    <h4 className="font-semibold text-sm mb-3">New Task</h4>
                    <input placeholder="Task title…" value={form.title||""} onChange={e=>setForm(f=>({...f,title:e.target.value}))}
                      className="input mb-2" />
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value as any}))} className="input text-sm">
                        {Object.keys(CAT_ICON).map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                      </select>
                      <select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value as any}))} className="input text-sm">
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                      </select>
                    </div>
                    <input placeholder="Crop name (optional)" value={form.cropName||""} onChange={e=>setForm(f=>({...f,cropName:e.target.value}))}
                      className="input mb-3 text-sm" />
                    <div className="flex gap-2">
                      <button onClick={handleAdd} className="btn btn-primary btn-sm flex-1">Save Task</button>
                      <button onClick={()=>setAdding(false)} className="btn btn-ghost btn-sm">Cancel</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Task list */}
            {dayTasks.length === 0 ? (
              <div className="text-center py-10">
                <div className="text-4xl mb-3 animate-float">📅</div>
                <p className="text-sm font-medium mb-1">No tasks for this day</p>
                <p className="text-xs" style={{color:"var(--muted)"}}>Click "Add Task" to schedule farm activities</p>
              </div>
            ) : (
              <div className="space-y-2">
                <AnimatePresence>
                  {dayTasks.map((task,i) => (
                    <motion.div key={task.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}
                      exit={{opacity:0,x:-20}} transition={{delay:i*0.05}}
                      className="flex items-center gap-3 p-3 rounded-xl border border-theme hover:border-primary/30 transition-all"
                      style={{background:"var(--bg)"}}>
                      <button onClick={()=>toggleTask(task.id)}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                          task.completed?"bg-primary border-primary":"border-[var(--border)] hover:border-primary"}`}
                        style={{background:task.completed?"var(--primary)":undefined}}>
                        {task.completed && <Check className="w-3 h-3 text-white" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${task.completed?"line-through opacity-50":""}`}>{task.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs capitalize" style={{color:CAT_COLOR[task.category]}}>
                            {task.category}
                          </span>
                          {task.cropName && <span className="text-xs" style={{color:"var(--muted)"}}>{task.cropName}</span>}
                        </div>
                      </div>
                      <div className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{background:PRIO_COLOR[task.priority]}} />
                      <button onClick={()=>deleteTask(task.id)}
                        className="btn btn-ghost btn-icon opacity-40 hover:opacity-100 hover:text-red-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </Card>
        </Reveal>

        {/* Upcoming tasks */}
        <Reveal className="lg:col-span-3" delay={0.15}>
          <Card className="p-5">
            <h3 className="font-bold text-sm mb-4">📋 Upcoming Tasks</h3>
            <div className="space-y-3">
              {upcoming.map((t,i)=>(
                <div key={t.id} className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{background:`${CAT_COLOR[t.category]}18`, color:CAT_COLOR[t.category]}}>
                    {CAT_ICON[t.category]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{t.title}</p>
                    <p className="text-xs mt-0.5" style={{color:"var(--muted)"}}>
                      {new Date(t.date).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
                      {t.cropName && ` · ${t.cropName}`}
                    </p>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                    style={{background:PRIO_COLOR[t.priority]}} />
                </div>
              ))}
              {upcoming.length===0 && (
                <p className="text-xs text-center py-4" style={{color:"var(--muted)"}}>No upcoming tasks 🎉</p>
              )}
            </div>

            {/* Summary */}
            <div className="mt-4 pt-4 border-t border-theme">
              <h4 className="text-xs font-bold mb-3" style={{color:"var(--muted)"}}>THIS WEEK</h4>
              {Object.entries(CAT_ICON).map(([cat])=>{
                const count = tasks.filter(t=>t.category===cat).length;
                if(!count) return null;
                return (
                  <div key={cat} className="flex items-center gap-2 mb-2">
                    <span style={{color:CAT_COLOR[cat]}}>{CAT_ICON[cat]}</span>
                    <span className="text-xs capitalize flex-1">{cat}</span>
                    <span className="badge badge-gray">{count}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </Reveal>
      </div>
    </AppShell>
  );
}
