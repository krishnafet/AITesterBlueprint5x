import { useCallback, useEffect, useState } from 'react'
import { getAllJobs, removeJob, saveJob, saveJobs } from '../data/jobStore'
import { compareJobsByPosition } from '../domain/jobs'
import { STATUSES } from '../domain/constants'

function sortJobs(jobs) {
  const statusOrder = new Map(STATUSES.map(({ id }, index) => [id, index]))
  return [...jobs].sort(
    (a, b) =>
      (statusOrder.get(a.status) ?? 0) - (statusOrder.get(b.status) ?? 0) ||
      compareJobsByPosition(a, b),
  )
}

export function useJobs() {
  const [jobs, setJobs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    getAllJobs()
      .then((storedJobs) => {
        if (active) setJobs(storedJobs)
      })
      .catch((error) => {
        if (active) setLoadError(`Could not load saved jobs: ${error.message}`)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const save = useCallback(async (job) => {
    await saveJob(job)
    setJobs((current) => sortJobs([...current.filter((item) => item.id !== job.id), job]))
  }, [])

  const saveMany = useCallback(async (updatedJobs) => {
    await saveJobs(updatedJobs)
    setJobs((current) => {
      const updates = new Map(updatedJobs.map((job) => [job.id, job]))
      return sortJobs(current.map((job) => updates.get(job.id) ?? job))
    })
  }, [])

  const remove = useCallback(async (id) => {
    await removeJob(id)
    setJobs((current) => current.filter((job) => job.id !== id))
  }, [])

  const restore = useCallback(async (job) => {
    await saveJob(job)
    setJobs((current) => sortJobs([...current.filter((item) => item.id !== job.id), job]))
  }, [])

  return { jobs, isLoading, loadError, save, saveMany, remove, restore }
}
