import { desc, eq } from 'drizzle-orm'
import { appMeta, appointments } from './db/schema'
import { db } from './db/client'
import { json, startApiServer } from './server'

async function readMeta() {
  const rows = await db.select().from(appMeta).orderBy(desc(appMeta.updatedAt)).limit(1)
  return rows[0]
}

async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url)

  if (request.method === 'GET' && url.pathname === '/api/health') {
    const meta = await readMeta()
    return json({
      ok: true,
      database: true,
      appName: meta?.appName || process.env.DIBOT_APP_NAME || 'Dibot App',
    })
  }

  if (request.method === 'GET' && url.pathname === '/api/meta') {
    return json({ data: await readMeta() })
  }

  if (url.pathname === '/api/appointments') {
    if (request.method === 'GET') {
      return json({ data: await db.select().from(appointments).orderBy(desc(appointments.appointmentDate)) })
    }
    if (request.method === 'POST') {
      const body = await request.json() as Omit<typeof appointments.$inferInsert, 'id' | 'createdAt'>
      const appointment = { ...body, id: crypto.randomUUID(), createdAt: new Date(), status: body.status ?? 'upcoming' }
      await db.insert(appointments).values(appointment)
      return json({ data: appointment }, { status: 201 })
    }
  }

  const match = url.pathname.match(/^\/api\/appointments\/([^/]+)$/)
  if (match) {
    const id = match[1]
    if (request.method === 'PATCH') {
      const body = await request.json() as Partial<typeof appointments.$inferInsert>
      await db.update(appointments).set(body).where(eq(appointments.id, id))
      const rows = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1)
      return rows[0] ? json({ data: rows[0] }) : json({ error: 'Cita no encontrada' }, { status: 404 })
    }
    if (request.method === 'DELETE') {
      await db.delete(appointments).where(eq(appointments.id, id))
      return json({ ok: true })
    }
  }

  return json({ error: 'Ruta no encontrada' }, { status: 404 })
}

startApiServer(handler)
