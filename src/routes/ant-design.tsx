import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ConfigProvider, App, Button, Drawer, notification } from 'antd'
import ruLocale from 'antd/locale/ru_RU'

import AntdTable from '#/tables/antd-table'
import AntdForm from '#/forms/antd-form'
import type { BookingRecord } from '#/schema'

export const Route = createFileRoute('/ant-design')({
  component: RouteComponent,
})

function RouteComponent() {
  const [notificationApi, context] = notification.useNotification()
  const [isDrawerOpened, setDrawer] = useState(false)
  const [editing, setEditing] = useState<BookingRecord | null>(null)

  return (
    <ConfigProvider locale={ruLocale}>
      <App>
        {context}
        <div style={{ padding: 12 }}>
          <h2 style={{ marginBottom: 8 }}>AntD</h2>
          <Button
            type="primary"
            style={{ marginBottom: 12 }}
            onClick={() => {
              setEditing(null)
              setDrawer(true)
            }}
          >
            Добавить
          </Button>

          <AntdTable
            notificationApi={notificationApi}
            onEdit={(row) => {
              setEditing(row)
              setDrawer(true)
            }}
          />

          <Drawer
            open={isDrawerOpened}
            width={420}
            onClose={() => setDrawer(false)}
            title={editing ? 'Редактирование' : 'Новый клиент'}
          >
            <AntdForm
              editingBooking={editing}
              notificationApi={notificationApi}
              onSuccess={() => setDrawer(false)}
            />
          </Drawer>
        </div>
      </App>
    </ConfigProvider>
  )
}