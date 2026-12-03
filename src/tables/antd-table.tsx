import { useMemo, useState } from 'react'
import { Button, Table, Space, Popconfirm, Input, type TableColumnsType } from 'antd'
import { EditTwoTone, DeleteTwoTone } from '@ant-design/icons'
import type { NotificationInstance } from 'antd/es/notification/interface'
import dayjs from 'dayjs'

import type { BookingRecord } from '#/schema'
import { useBookingStore } from '#/store'

type Props = {
  notificationApi: NotificationInstance
  onEdit: (record: BookingRecord) => void
}

export default function AntdTable({ notificationApi, onEdit }: Props) {
  const bookings = useBookingStore((s) => s.bookings)
  const deleteBooking = useBookingStore((s) => s.deleteBooking)
  const [search, setSearch] = useState('')

  const data = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return bookings
    return bookings.filter(
      (b) => b.fullName.toLowerCase().includes(q) || b.phone.includes(q),
    )
  }, [bookings, search])

  const columns: TableColumnsType<BookingRecord> = [
    {
      title: 'Имя',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName, 'ru'),
    },
    {
      title: 'Телефон',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Дата рождения',
      dataIndex: 'birthDate',
      key: 'birthDate',
      sorter: (a, b) => dayjs(a.birthDate).unix() - dayjs(b.birthDate).unix(),
      render: (v: string) => dayjs(v).format('DD.MM.YYYY'),
    },
    {
      title: 'Терапевт',
      dataIndex: 'therapist',
      key: 'therapist',
    },
    {
      title: 'Дата записи',
      dataIndex: 'bookingDate',
      key: 'bookingDate',
      sorter: (a, b) => dayjs(a.bookingDate).unix() - dayjs(b.bookingDate).unix(),
      render: (v: string) => dayjs(v).format('DD.MM.YYYY'),
    },
    {
      title: 'Время',
      dataIndex: 'bookingTime',
      key: 'bookingTime',
    },
    {
      title: 'Оплата',
      dataIndex: 'paymentType',
      key: 'paymentType',
      filters: [
        { text: 'Карта', value: 'card' },
        { text: 'Наличные', value: 'cash' },
      ],
      onFilter: (value, record) => value === record.paymentType,
      render: (v: string) => (v === 'card' ? 'Карта' : 'Наличные'),
    },
    {
      title: '',
      key: 'actions',
      render: (_, row) => (
        <Space size="small">
          <Button icon={<EditTwoTone />} shape="circle" onClick={() => onEdit(row)} />
          <Popconfirm
            title="Удаление клиента"
            description="Подтвердите операцию"
            onConfirm={() => {
              deleteBooking(row.id)
              notificationApi.warning({ title: 'Успешно', description: 'Запись удалена' })
            }}
          >
            <Button icon={<DeleteTwoTone />} shape="circle" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Input.Search
        placeholder="Поиск по имени или телефону..."
        allowClear
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 320 }}
      />
      <Table<BookingRecord>
        rowKey="id"
        dataSource={data}
        columns={columns}
        pagination={{ pageSize: 5 }}
      />
    </Space>
  )
}