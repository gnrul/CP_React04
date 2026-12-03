import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { MantineProvider, Modal, Button } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { useDisclosure } from '@mantine/hooks'

import '@mantine/core/styles.css'
import '@mantine/dates/styles.css'
import '@mantine/notifications/styles.css'

import HookForm from '#/forms/hook-form'
import MantineTable from '#/tables/mantine-table'
import type { BookingRecord } from '#/schema'

export const Route = createFileRoute('/rhf-mantine')({ component: Home })

function Home() {
  const [opened, { open, close }] = useDisclosure(false)
  const [editing, setEditing] = useState<BookingRecord | null>(null)

  return (
    <MantineProvider>
      <Notifications />
      <div style={{ padding: 12 }}>
        <h2 style={{ marginBottom: 8 }}>React Hook Form</h2>
        <Button
          mb="md"
          onClick={() => {
            setEditing(null)
            open()
          }}
        >
          Добавить клиента
        </Button>

        <MantineTable
          onEdit={(row) => {
            setEditing(row)
            open()
          }}
        />

        <Modal
          title={editing ? 'Редактирование' : 'Новый клиент'}
          opened={opened}
          onClose={close}
        >
          <HookForm key={editing?.id ?? 'new'} editingBooking={editing} onSuccess={close} />
        </Modal>
      </div>
    </MantineProvider>
  )
}