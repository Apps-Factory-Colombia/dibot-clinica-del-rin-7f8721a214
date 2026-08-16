import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Activity, Bell, CalendarDays, ChevronRight, Clock3, FileText, Home, Plus, UserRound, X } from 'lucide-react'

type Appointment = { id: string; patientName: string; specialty: string; doctor: string; appointmentDate: string; appointmentTime: string; status: string; notes?: string | null }
const formSchema = z.object({ specialty: z.string().min(1, 'Elige una especialidad'), doctor: z.string().min(1), appointmentDate: z.string().min(1, 'Elige un día'), appointmentTime: z.string().min(1, 'Elige un horario') })
type FormValues = z.infer<typeof formSchema>
const times = ['09:00', '10:30', '12:00', '16:30']
const api = async (url: string, options?: RequestInit) => { const response = await fetch(url, { headers: { 'content-type': 'application/json' }, ...options }); if (!response.ok) throw new Error('No pudimos conectar con la clínica'); return response.json() }

function App() {
  const [tab, setTab] = useState('home')
  const [booking, setBooking] = useState(false)
  const [success, setSuccess] = useState(false)
  const queryClient = useQueryClient()
  const appointmentsQuery = useQuery<{ data: Appointment[] }>({ queryKey: ['appointments'], queryFn: () => api('/api/appointments') })
  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { specialty: 'Nefrología', doctor: 'Dra. Elena Ruiz', appointmentDate: '2026-08-21', appointmentTime: '10:30' } })
  const createAppointment = useMutation({ mutationFn: (values: FormValues) => api('/api/appointments', { method: 'POST', body: JSON.stringify({ ...values, patientName: 'María González', notes: null }) }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['appointments'] }); setBooking(false); setSuccess(true); form.reset() } })
  const appointments = appointmentsQuery.data?.data ?? []
  const next = appointments.find((item) => item.status === 'upcoming')
  const dateLabel = (date?: string) => date ? new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date}T12:00:00`)) : ''

  return <main className="shell">
    <header className="topbar"><div className="brand-mark"><Activity size={19} strokeWidth={2.5} /></div><span>Clínica del Rin</span><span className="sr-only">Clinica del Rin</span><button className="icon-btn" aria-label="Notificaciones"><Bell size={20} /></button></header>
    {success && <div className="toast"><span>✓</span><div><strong>Cita confirmada</strong><small>Te esperamos en Clínica del Rin</small></div><button onClick={() => setSuccess(false)} aria-label="Cerrar"><X size={16} /></button></div>}
    {tab === 'home' && <section className="page fade-in"><div className="welcome"><div><p className="eyebrow">MI SALUD RENAL</p><h1>Hola, María</h1><p className="muted">Cuidar de ti empieza hoy.</p></div><div className="avatar">MG</div></div>
      <div className="health-card"><div className="health-head"><span className="pulse"><Activity size={16} /></span><span>Tu bienestar</span><span className="status">Estable</span></div><h2>Todo en orden</h2><p>Tu último control está al día. Sigue con tus hábitos saludables.</p><div className="progress"><span /></div><small>Próxima revisión en 3 meses</small></div>
      <div className="section-head"><h2>Tu próxima cita</h2><button onClick={() => setTab('appointments')}>Ver todas <ChevronRight size={16} /></button></div>
      {appointmentsQuery.isLoading ? <div className="skeleton" /> : appointmentsQuery.isError ? <div className="empty">No pudimos cargar tus citas. <button onClick={() => appointmentsQuery.refetch()}>Reintentar</button></div> : next ? <AppointmentCard appointment={next} dateLabel={dateLabel} /> : <div className="empty">No tienes citas próximas.</div>}
      <button className="primary full" onClick={() => setBooking(true)}><Plus size={19} /> Reservar una cita</button>
      <div className="section-head resources"><h2>Accesos rápidos</h2></div><div className="quick-grid"><button><FileText size={20} /><span>Mis informes</span></button><button><Clock3 size={20} /><span>Tratamientos</span></button></div>
    </section>}
    {tab === 'appointments' && <section className="page fade-in"><p className="eyebrow">AGENDA</p><h1>Mis citas</h1><p className="muted">Tus visitas, en un solo lugar.</p><button className="primary full" onClick={() => setBooking(true)}><Plus size={19} /> Nueva cita</button><div className="appointments-list">{appointmentsQuery.isLoading ? <div className="skeleton" /> : appointments.length ? appointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} dateLabel={dateLabel} />) : <div className="empty">Tu agenda está libre por ahora.</div>}</div></section>}
    {tab === 'profile' && <section className="page fade-in"><p className="eyebrow">MI CUENTA</p><h1>Tu perfil</h1><div className="profile-card"><div className="avatar large">MG</div><div><h2>María González</h2><p className="muted">Paciente desde 2024</p></div><ChevronRight size={18} /></div><div className="settings"><button><UserRound size={19} /> Datos personales <ChevronRight size={16} /></button><button><FileText size={19} /> Historial médico <ChevronRight size={16} /></button></div></section>}
    <nav className="bottom-nav"><button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}><Home size={21} /><span>Inicio</span></button><button className={tab === 'appointments' ? 'active' : ''} onClick={() => setTab('appointments')}><CalendarDays size={21} /><span>Citas</span></button><button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><UserRound size={21} /><span>Perfil</span></button></nav>
    {booking && <div className="overlay"><form className="sheet" onSubmit={form.handleSubmit((values) => createAppointment.mutate(values))}><div className="sheet-title"><div><p className="eyebrow">NUEVA RESERVA</p><h2>Agenda tu visita</h2></div><button type="button" className="icon-btn" onClick={() => setBooking(false)}><X size={21} /></button></div><label>Especialidad<select {...form.register('specialty')}><option>Nefrología</option><option>Nutrición renal</option><option>Medicina interna</option></select></label><label>Especialista<select {...form.register('doctor')}><option>Dra. Elena Ruiz</option><option>Dr. Pablo Martín</option></select></label><label>Día<input type="date" {...form.register('appointmentDate')} /></label>{form.formState.errors.appointmentDate && <small className="form-error">{form.formState.errors.appointmentDate.message}</small>}<label>Horario<div className="time-grid">{times.map((time) => <button type="button" key={time} className={form.watch('appointmentTime') === time ? 'time selected' : 'time'} onClick={() => form.setValue('appointmentTime', time)}>{time}</button>)}</div></label>{createAppointment.isError && <div className="form-error">No pudimos reservar. Inténtalo de nuevo.</div>}<button className="primary full" disabled={createAppointment.isPending}>{createAppointment.isPending ? 'Confirmando…' : 'Confirmar cita'}</button></form></div>}
  </main>
}

function AppointmentCard({ appointment, dateLabel }: { appointment: Appointment; dateLabel: (date?: string) => string }) { return <article className="appointment-card"><div className="date-box"><strong>{new Date(`${appointment.appointmentDate}T12:00:00`).getDate()}</strong><span>{new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(new Date(`${appointment.appointmentDate}T12:00:00`)).replace('.', '')}</span></div><div className="appointment-info"><span className="tag">{appointment.status === 'upcoming' ? 'PRÓXIMA' : 'COMPLETADA'}</span><h3>{appointment.specialty}</h3><p>{appointment.doctor}</p><small>{dateLabel(appointment.appointmentDate)} · {appointment.appointmentTime}</small></div><ChevronRight size={18} className="card-arrow" /></article> }

export default App
