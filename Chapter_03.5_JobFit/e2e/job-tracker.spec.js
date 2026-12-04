import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

async function addJob(page, company, role) {
  await page.getByTestId('add-job-button').click()
  await page.getByLabel('Company *').fill(company)
  await page.getByLabel('Job title *').fill(role)
  await page.getByTestId('job-form').getByRole('button', { name: 'Add job', exact: true }).click()
  await expect(page.getByText(company, { exact: true })).toBeVisible()
}

test('creates a job and restores it from IndexedDB after reload', async ({ page }) => {
  await addJob(page, 'Northstar Labs', 'QA Engineer')
  await page.reload()

  await expect(page.getByText('Northstar Labs', { exact: true })).toBeVisible()
  await expect(page.getByTestId('column-wishlist').getByTestId('job-card')).toHaveCount(1)
})

test('moves a job with the accessible Move to control and sets applied date', async ({ page }) => {
  await addJob(page, 'Juniper Works', 'Test Automation Engineer')

  await page.getByLabel('Move Test Automation Engineer at Juniper Works to').selectOption('applied')

  const appliedColumn = page.getByTestId('column-applied')
  await expect(appliedColumn.getByText('Juniper Works', { exact: true })).toBeVisible()
  await expect(appliedColumn.getByText(/0 days since applied/)).toBeVisible()

  await page.reload()
  await expect(page.getByTestId('column-applied').getByText('Juniper Works', { exact: true })).toBeVisible()
})

test('edits a job, confirms deletion, and supports undo', async ({ page }) => {
  await addJob(page, 'Cedar Point', 'QA Analyst')
  await page.getByRole('button', { name: 'Edit QA Analyst at Cedar Point' }).click()
  await page.getByLabel('Job title *').fill('Senior QA Analyst')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Senior QA Analyst', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Delete Senior QA Analyst at Cedar Point' }).click()
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await page.getByRole('button', { name: 'Delete job' }).click()
  await expect(page.getByText('Cedar Point', { exact: true })).not.toBeVisible()

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Cedar Point', { exact: true })).toBeVisible()
})

test('supports dragging a job between columns', async ({ page }) => {
  await addJob(page, 'Maple Systems', 'Quality Engineer')

  const handle = page.getByRole('button', { name: 'Drag Quality Engineer at Maple Systems' })
  const target = page.getByTestId('column-follow-up')
  const sourceBox = await handle.boundingBox()
  const targetBox = await target.boundingBox()

  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 35, { steps: 12 })
  await page.mouse.up()

  await expect(target.getByText('Maple Systems', { exact: true })).toBeVisible()
  await expect(target.getByTestId('job-card')).toHaveCount(1)
})

test('renders a board with 500 stored jobs', async ({ page }) => {
  await page.evaluate(async () => {
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('local-job-tracker', 1)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    const transaction = database.transaction('jobs', 'readwrite')
    const store = transaction.objectStore('jobs')
    const timestamp = new Date().toISOString()

    for (let index = 0; index < 500; index += 1) {
      store.put({
        id: `perf-${index}`,
        company: `Test Company ${index}`,
        role: `QA Role ${index}`,
        jobUrl: '',
        source: 'Other',
        resumeName: '',
        dateApplied: '',
        location: '',
        workMode: '',
        salaryRange: '',
        priority: 'Medium',
        nextAction: '',
        nextActionDueDate: '',
        contactName: '',
        contactEmail: '',
        contactPhone: '',
        jobDescription: '',
        interviewRounds: [],
        notes: '',
        status: 'wishlist',
        statusHistory: [{ status: 'wishlist', timestamp }],
        createdAt: timestamp,
        updatedAt: timestamp,
        position: index,
      })
    }

    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
    database.close()
  })

  await page.reload()
  await expect(page.getByTestId('column-wishlist').getByTestId('job-card')).toHaveCount(500, {
    timeout: 20_000,
  })
})
