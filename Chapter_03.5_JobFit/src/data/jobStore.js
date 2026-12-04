import { openDB } from 'idb'
import { STATUSES } from '../domain/constants'
import { compareJobsByPosition } from '../domain/jobs'

export const DATABASE_NAME = 'local-job-tracker'
export const DATABASE_VERSION = 1
const JOBS_STORE = 'jobs'

let databasePromise

function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(JOBS_STORE)) {
          const store = database.createObjectStore(JOBS_STORE, { keyPath: 'id' })
          store.createIndex('status', 'status')
          store.createIndex('updatedAt', 'updatedAt')
        }
      },
    })
  }

  return databasePromise
}

export async function getAllJobs() {
  const database = await getDatabase()
  const jobs = await database.getAll(JOBS_STORE)
  const statusOrder = new Map(STATUSES.map(({ id }, index) => [id, index]))

  return jobs.sort(
    (a, b) =>
      (statusOrder.get(a.status) ?? 0) - (statusOrder.get(b.status) ?? 0) ||
      compareJobsByPosition(a, b),
  )
}

export async function saveJob(job) {
  const database = await getDatabase()
  await database.put(JOBS_STORE, job)
}

export async function saveJobs(jobs) {
  const database = await getDatabase()
  const transaction = database.transaction(JOBS_STORE, 'readwrite')

  await Promise.all(jobs.map((job) => transaction.store.put(job)))
  await transaction.done
}

export async function removeJob(id) {
  const database = await getDatabase()
  await database.delete(JOBS_STORE, id)
}
