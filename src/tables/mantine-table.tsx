import { useState } from 'react'
import { Popover, Stack, Button, Group, Table, ActionIcon, Text } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import dayjs from 'dayjs'

import type { BookingRecord } from '#/schema'
import { useBookingStore } from '#/store'

function DeletePopover({ record }: { record: BookingRecord }) {
  const [opened, setOpened] = useState(false)
  const deleteBooking = useBookingStore((s) => s.deleteBooking)

  return (
    <Popover opened={opened} onChange={setOpened} width={220}>
      <Popover.Target>
        <ActionIcon onClick={() => setOpened((o) => !o)}>X</ActionIcon>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap="xs">
          <Text size="sm">Удалить {record.fullName}?</Text>
          <Group gap="xs">
            <Button size="xs" variant="default" onClick={() => setOpened(false)}>
              Отмена
            </Button>
            <Button
              size="xs"
              color="red"
              onClick={() => {
                deleteBooking(record.id)
                setOpened(false)
                notifications.show({
                  title: 'Удалено',
                  message: `Запись ${record.fullName} удалена`,
                })
              }}
            >
              Да
            </Button>
          </Group>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )
}

export default function MantineTable({ onEdit }: { onEdit: (r: BookingRecord) => void }) {
  const bookings = useBookingStore((s) => s.bookings)

  return (
    <Table withTableBorder>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Имя</Table.Th>
          <Table.Th>Телефон</Table.Th>
          <Table.Th>Дата рождения</Table.Th>
          <Table.Th>Терапевт</Table.Th>
          <Table.Th>Дата записи</Table.Th>
          <Table.Th>Время</Table.Th>
          <Table.Th>Оплата</Table.Th>
          <Table.Th />
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {bookings.length === 0 ? (
          <Table.Tr>
            <Table.Td colSpan={8}>Нет записей</Table.Td>
          </Table.Tr>
        ) : (
          bookings.map((row) => (
            <Table.Tr key={row.id}>
              <Table.Td>{row.fullName}</Table.Td>
              <Table.Td>{row.phone}</Table.Td>
              <Table.Td>{dayjs(row.birthDate).format('DD.MM.YYYY')}</Table.Td>
              <Table.Td>{row.therapist}</Table.Td>
              <Table.Td>{dayjs(row.bookingDate).format('DD.MM.YYYY')}</Table.Td>
              <Table.Td>{row.bookingTime}</Table.Td>
              <Table.Td>{row.paymentType === 'card' ? 'Карта' : 'Наличные'}</Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <ActionIcon onClick={() => onEdit(row)}>🖊</ActionIcon>
                  <DeletePopover record={row} />
                </Group>
              </Table.Td>
            </Table.Tr>
          ))
        )}
      </Table.Tbody>
    </Table>
  )
}