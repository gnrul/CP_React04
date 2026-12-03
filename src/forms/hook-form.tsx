import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Stack,
  TextInput,
  Checkbox,
  Button,
  Group,
  Radio,
  Select,
  Stepper,
} from '@mantine/core'
import { DateInput, DatePicker } from '@mantine/dates'
import { notifications } from '@mantine/notifications'
import dayjs from 'dayjs'

import {
  bookingSchema,
  step1Schema,
  step2Schema,
  THERAPISTS,
  TIME_SLOTS,
  formatPhone,
  type BookingFormInput,
  type BookingFormValues,
  type BookingRecord,
} from '#/schema'
import { useBookingStore } from '#/store'

const stepFields = [
  step1Schema.keyof().options,
  step2Schema.keyof().options,
] as const

type Props = {
  editingBooking?: BookingRecord | null
  onSuccess: () => void
}

export default function HookForm({ editingBooking, onSuccess }: Props) {
  const [step, setStep] = useState(0)
  const addBooking = useBookingStore((s) => s.addBooking)
  const updateBooking = useBookingStore((s) => s.updateBooking)

  const {
    register,
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<BookingFormInput, unknown, BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: editingBooking ?? {
      fullName: '',
      phone: '+7 (',
      birthDate: '',
      therapist: '',
      bookingDate: dayjs().format('YYYY-MM-DD'),
      bookingTime: '',
      paymentType: 'card',
      agreement: true,
    },
  })

  const nextStep = async () => {
    if (await trigger(stepFields[step], { shouldFocus: true })) {
      setStep((s) => s + 1)
    }
  }

  const onSubmit = (data: BookingFormValues) => {
    if (editingBooking) {
      updateBooking(editingBooking.id, data)
      notifications.show({ title: 'Обновлено', message: data.fullName })
    } else {
      addBooking(data)
      notifications.show({ title: 'Создано', message: data.fullName })
    }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="sm">
        <Stepper active={step} size="xs">
          <Stepper.Step label="Шаг 1" />
          <Stepper.Step label="Шаг 2" />
          <Stepper.Step label="Шаг 3" />
        </Stepper>

        {step === 0 && (
          <>
            <TextInput
              label="Имя"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextInput
                  label="Телефон"
                  placeholder="+7 (999) 000-00-00"
                  value={field.value}
                  onChange={(e) => field.onChange(formatPhone(e.currentTarget.value))}
                  error={errors.phone?.message}
                />
              )}
            />
            <Controller
              name="birthDate"
              control={control}
              render={({ field }) => (
                <DateInput
                  label="Дата рождения"
                  placeholder="ДД.ММ.ГГГГ"
                  valueFormat="DD.MM.YYYY"
                  value={field.value || null}
                  onChange={(v) => field.onChange(v ?? '')}
                  error={errors.birthDate?.message}
                />
              )}
            />
            <Button type="button" onClick={nextStep}>
              Далее
            </Button>
          </>
        )}

        {step === 1 && (
          <>
            <Controller
              name="therapist"
              control={control}
              render={({ field }) => (
                <Select
                  label="Терапевт"
                  data={[...THERAPISTS]}
                  value={field.value || null}
                  onChange={(v) => field.onChange(v ?? '')}
                  error={errors.therapist?.message}
                />
              )}
            />
            <Controller
              name="bookingDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={field.value || null}
                  onChange={(v) => v && field.onChange(v)}
                />
              )}
            />
            <Controller
              name="bookingTime"
              control={control}
              render={({ field }) => (
                <Radio.Group
                  label="Время"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.bookingTime?.message}
                >
                  <Group gap="xs" mt="xs">
                    {TIME_SLOTS.map((slot) => (
                      <Radio key={slot} value={slot} label={slot} />
                    ))}
                  </Group>
                </Radio.Group>
              )}
            />
            <Group justify="space-between">
              <Button type="button" variant="default" onClick={() => setStep(0)}>
                Назад
              </Button>
              <Button type="button" onClick={nextStep}>
                Далее
              </Button>
            </Group>
          </>
        )}

        {step === 2 && (
          <>
            <Controller
              name="paymentType"
              control={control}
              render={({ field }) => (
                <Radio.Group label="Оплата" value={field.value} onChange={field.onChange}>
                  <Group mt="xs">
                    <Radio value="card" label="Карта" />
                    <Radio value="cash" label="Наличные" />
                  </Group>
                </Radio.Group>
              )}
            />
            <Controller
              name="agreement"
              control={control}
              render={({ field }) => (
                <Checkbox
                  label="Согласен с условиями"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.currentTarget.checked)}
                  error={errors.agreement?.message}
                />
              )}
            />
            <Group justify="space-between">
              <Button type="button" variant="default" onClick={() => setStep(1)}>
                Назад
              </Button>
              <Button type="submit">{editingBooking ? 'Сохранить' : 'Отправить'}</Button>
            </Group>
          </>
        )}
      </Stack>
    </form>
  )
}