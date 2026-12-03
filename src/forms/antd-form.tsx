import { useEffect } from 'react'
import { Button, Select, Radio, DatePicker, TimePicker, Form, Input, Checkbox } from 'antd'
import type { NotificationInstance } from 'antd/es/notification/interface'
import dayjs from 'dayjs'

import {
  THERAPISTS,
  formatPhone,
  type BookingFormValues,
  type BookingRecord,
} from '#/schema'
import { useBookingStore } from '#/store'

type Props = {
  editingBooking?: BookingRecord | null
  notificationApi: NotificationInstance
  onSuccess: () => void
}

export default function AntdForm({ editingBooking, notificationApi, onSuccess }: Props) {
  const [form] = Form.useForm()
  const addBooking = useBookingStore((s) => s.addBooking)
  const updateBooking = useBookingStore((s) => s.updateBooking)

  useEffect(() => {
    if (editingBooking) {
      form.setFieldsValue({
        ...editingBooking,
        birthDate: dayjs(editingBooking.birthDate),
        bookingDate: dayjs(editingBooking.bookingDate),
        bookingTime: dayjs(editingBooking.bookingTime, 'HH:mm'),
      })
    } else {
      form.resetFields()
      form.setFieldsValue({ phone: '+7 (', paymentType: 'card', agreement: true })
    }
  }, [editingBooking, form])

  const handleFinish = (values: Record<string, unknown>) => {
    const payload: BookingFormValues = {
      fullName: String(values.fullName),
      phone: String(values.phone),
      birthDate: dayjs(values.birthDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      therapist: String(values.therapist),
      bookingDate: dayjs(values.bookingDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      bookingTime: dayjs(values.bookingTime as dayjs.Dayjs).format('HH:mm'),
      paymentType: values.paymentType as 'cash' | 'card',
      agreement: Boolean(values.agreement),
    }

    if (editingBooking) {
      updateBooking(editingBooking.id, payload)
      notificationApi.success({ title: 'Обновлено', description: payload.fullName })
    } else {
      addBooking(payload)
      notificationApi.success({ title: 'Создано', description: payload.fullName })
    }
    onSuccess()
  }

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item label="Имя" name="fullName" rules={[{ required: true, message: 'Заполните поле' }]}>
        <Input />
      </Form.Item>
      <Form.Item
        label="Телефон"
        name="phone"
        getValueFromEvent={(e) => formatPhone(e.target.value)}
        rules={[
          { required: true, message: 'Заполните поле' },
          {
            pattern: /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/,
            message: 'Формат: +7 (xxx) xxx-xx-xx',
          },
        ]}
      >
        <Input type="tel" placeholder="+7 (999) 000-00-00" />
      </Form.Item>
      <Form.Item label="Дата рождения" name="birthDate" rules={[{ required: true, message: 'Выберите дату' }]}>
        <DatePicker format="DD.MM.YYYY" style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item label="Терапевт" name="therapist" rules={[{ required: true, message: 'Выберите терапевта' }]}>
        <Select options={THERAPISTS.map((t) => ({ label: t, value: t }))} />
      </Form.Item>
      <Form.Item label="Дата записи" name="bookingDate" rules={[{ required: true, message: 'Выберите дату' }]}>
        <DatePicker format="DD.MM.YYYY" style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item label="Время" name="bookingTime" rules={[{ required: true, message: 'Выберите время' }]}>
        <TimePicker format="HH:mm" minuteStep={15} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item label="Оплата" name="paymentType" rules={[{ required: true, message: 'Выберите оплату' }]}>
        <Radio.Group>
          <Radio value="card">Карта</Radio>
          <Radio value="cash">Наличные</Radio>
        </Radio.Group>
      </Form.Item>
      <Form.Item
        name="agreement"
        valuePropName="checked"
        rules={[
          {
            validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error('Примите условия'))),
          },
        ]}
      >
        <Checkbox>Согласен с условиями</Checkbox>
      </Form.Item>
      <Button block type="primary" htmlType="submit">
        {editingBooking ? 'Сохранить' : 'Отправить'}
      </Button>
    </Form>
  )
}