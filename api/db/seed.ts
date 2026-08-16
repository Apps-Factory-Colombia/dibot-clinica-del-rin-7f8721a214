import { appMeta, appointments } from './schema'
import { db } from './client'

const appName = process.env.DIBOT_APP_NAME?.trim() || 'Dibot App'

await db.insert(appMeta).values({
  id: 'app',
  appName,
  updatedAt: new Date(),
}).onConflictDoUpdate({
  target: appMeta.id,
  set: { appName, updatedAt: new Date() },
})

await db.insert(appointments).values({
  id: 'appointment-demo', patientName: 'María González', specialty: 'Nefrología',
  doctor: 'Dra. Elena Ruiz', appointmentDate: '2026-08-21', appointmentTime: '10:30',
  status: 'upcoming', notes: 'Traer resultados de laboratorio.', createdAt: new Date(),
}).onConflictDoNothing()

console.log(`[seed] Base metadata preparada para ${appName}.`)
