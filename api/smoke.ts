import { eq } from 'drizzle-orm'
import { appMeta, appointments } from './db/schema'
import { db } from './db/client'

const smokeId = '__dibot_smoke__'
const firstName = `${process.env.DIBOT_APP_NAME?.trim() || 'Dibot App'} Smoke`

try {
  await db.delete(appMeta).where(eq(appMeta.id, smokeId))
  await db.delete(appointments).where(eq(appointments.id, smokeId))
  await db.insert(appMeta).values({ id: smokeId, appName: firstName, updatedAt: new Date() })

  const created = await db.select().from(appMeta).where(eq(appMeta.id, smokeId)).limit(1)
  if (created[0]?.appName !== firstName) throw new Error('Smoke create/read falló.')

  const updatedName = `${firstName} Updated`
  await db.update(appMeta).set({ appName: updatedName, updatedAt: new Date() }).where(eq(appMeta.id, smokeId))
  const updated = await db.select().from(appMeta).where(eq(appMeta.id, smokeId)).limit(1)
  if (updated[0]?.appName !== updatedName) throw new Error('Smoke update falló.')

  await db.insert(appointments).values({ id: smokeId, patientName: 'Smoke', specialty: 'Nefrología', doctor: 'Dr. Test', appointmentDate: '2026-01-01', appointmentTime: '09:00', status: 'upcoming', createdAt: new Date() })
  const appointment = await db.select().from(appointments).where(eq(appointments.id, smokeId)).limit(1)
  if (!appointment[0]) throw new Error('Smoke cita create/read falló.')
  await db.update(appointments).set({ status: 'completed' }).where(eq(appointments.id, smokeId))
  const changed = await db.select().from(appointments).where(eq(appointments.id, smokeId)).limit(1)
  if (changed[0]?.status !== 'completed') throw new Error('Smoke cita update falló.')
} finally {
  await db.delete(appMeta).where(eq(appMeta.id, smokeId))
  await db.delete(appointments).where(eq(appointments.id, smokeId))
}

console.log('[smoke] CRUD Turso create/read/update/delete verificado.')
