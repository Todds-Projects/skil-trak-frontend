import React, { useEffect, useMemo, useState } from 'react'
import {
    AvailabilityData,
    generateAvailabilityDays,
} from './generateAvailabilityDays'
import { useNotification } from '@hooks'
import { useRouter } from 'next/router'
import moment from 'moment'
import { GlobalStyles } from './apptModalStyles'
import { ShowErrorNotifications } from '@components'
import { ModalHeader } from './ModalHeader'
import { DateSection } from './DateSection'
import { ArrowRight, Clock, Lightbulb } from 'lucide-react'
import { TimeSection } from './TimeSection'
import { SuccessState } from './SuccessState'
import { BookingFooter } from './BookingFooter'
import { RtoV2Api } from '@queries'

interface AppointmentBookingModalProps {
    availability: AvailabilityData
    supervisorName?: string
    // bookAppointment: any
    // resultBookAppointment: any
    wprId: number
    indId: number
    onClose?: () => void
}

export const AppointmentBookingModalV2 = ({
    availability,
    supervisorName = 'Dr. Sarah Johnson',
    // bookAppointment,
    // resultBookAppointment,
    wprId,
    indId,
    onClose,
}: AppointmentBookingModalProps) => {
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [selectedTime, setSelectedTime] = useState<string | null>(null)
    const [selectedSlotId, setSelectedSlotId] = useState<any>(null)
    const [isBooked, setIsBooked] = useState(false)
    const [isAnimating, setIsAnimating] = useState(false)
    const { notification } = useNotification()
    const router = useRouter()
    const [bookAppointment, resultBookAppointment] =
        RtoV2Api.Students.useBookAppointmentExternally()

    const [requestNewDates, requestNewDatesResult] =
        RtoV2Api.Students.useRequestNewDatesForAppointment()
    const availableDays = useMemo(
        () => generateAvailabilityDays(availability),
        [availability]
    )
    const selectedDay = availableDays.find((day) => day.date === selectedDate)

    // const isPastAppointment =
    //     selectedDate && selectedTime
    //         ? moment(
    //               `${selectedDate} ${selectedTime}`,
    //               'YYYY-MM-DD hh:mm A'
    //           ).isBefore(moment())
    //         : false

    // const isPastSchedule = availableDays.every((day) =>
    //     moment(day.date).endOf('day').isBefore(moment())
    // )

    // const isDisabledUI = isPastSchedule || isPastAppointment

    useEffect(() => {
        if (resultBookAppointment?.isSuccess) {
            notification.success({
                title: 'Appointment booked',
                description: 'Your appointment has been booked successfully',
            })
            setIsBooked(true)
            setIsAnimating(false)
            if (onClose) {
                onClose()
            } else {
                setTimeout(() => {
                    router.push('/')
                }, 2000)
            }
        }
    }, [resultBookAppointment])
    useEffect(() => {
        if (requestNewDatesResult?.isSuccess) {
            notification.success({
                title: 'New dates requested',
                description:
                    'Your request for new appointment dates has been submitted successfully',
            })
            // setIsBooked(true)
            setIsAnimating(false)
            if (onClose) {
                onClose()
            } else {
                setTimeout(() => {
                    router.push('/')
                }, 2000)
            }
        }
    }, [requestNewDatesResult])

    const handleDateSelect = (date: string) => {
        setSelectedDate(date)
        setSelectedTime(null)
    }

    const handleTimeSelect = (time: string, slotId: number) => {
        setSelectedTime(time)
        setSelectedSlotId(slotId)
    }

    const isPastDate = useMemo(() => {
        if (!selectedDay) return false

        if (!selectedDay.slots?.length) return true

        return selectedDay.slots.every((slot) =>
            moment(
                `${selectedDay.date} ${slot?.startTime}`,
                'YYYY-MM-DD hh:mm A'
            ).isBefore(moment())
        )
    }, [selectedDay])
    const isAllDatesPast = useMemo(() => {
        if (!availableDays?.length) return false

        return availableDays.every((day) => {
            // If no slots → treat as past
            if (!day.slots?.length) return true

            // Check if ALL slots are past
            const allSlotsPast = day.slots.every((slot) => {
                const slotDateTime = moment(
                    `${day.date} ${slot?.startTime}`,
                    'YYYY-MM-DD hh:mm A'
                )

                return slotDateTime.isBefore(moment())
            })

            return allSlotsPast
        })
    }, [availableDays])
    const handleBooking = () => {
        const payload = {
            time: selectedTime,
            date: selectedDay?.date,
            indId: indId,
            wprId: wprId,
        }

        if (selectedDate && selectedTime) {
            setIsAnimating(true)
            if (bookAppointment) {
                bookAppointment(payload)
            }
        }
    }
    const handleNewDateRequest = () => {
        if (requestNewDates) {
            requestNewDates({
                params: {
                    avbId: availability?.id,
                },
                id: wprId,
            })
        }
    }

    return (
        <>
            <ShowErrorNotifications result={resultBookAppointment} />
            <GlobalStyles />

            <div
                className="bg-white w-full overflow-hidden transition-all duration-500 transform"
                style={{
                    borderRadius: '16px',
                    maxHeight: '92vh',
                }}
            >
                <ModalHeader
                    supervisorName={supervisorName}
                    onClose={onClose}
                />
                {isAllDatesPast && availability?.requestedTochange ? (
                    <div className="mx-auto my-6 max-w-xl animate-in fade-in slide-in-from-bottom duration-500 bg-linear-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-5">
                        <div className="flex flex-col items-center text-center gap-3">
                            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center shrink-0">
                                <Clock className="w-6 h-6 text-amber-600" />
                            </div>

                            <div>
                                <h4 className="text-amber-900 font-bold mb-2">
                                    Request Submitted
                                </h4>

                                <p className="text-amber-700 text-sm leading-relaxed">
                                    Your request for new availability dates has
                                    been submitted. Once the slots are updated,
                                    they will appear here, and you will be able
                                    to select and book your appointment.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {isAllDatesPast && (
                            <div className="mx-6 mt-2 animate-in fade-in slide-in-from-bottom duration-500 bg-linear-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                                        <Lightbulb className="w-5 h-5 text-amber-600" />
                                    </div>

                                    <div>
                                        <h4 className="text-amber-900 font-bold text-sm mb-1">
                                            All available dates have passed
                                        </h4>

                                        <p className="text-amber-700 text-xs leading-relaxed">
                                            The provided appointment dates are
                                            no longer available. You can request
                                            new dates by clicking the
                                            <span className="font-bold">
                                                {' '}
                                                "Request new dates"{' '}
                                            </span>
                                            button below.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div
                            className="px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto"
                            style={{ maxHeight: 'calc(92vh - 200px)' }}
                        >
                            {!isBooked ? (
                                <div className="space-y-4 sm:space-y-5">
                                    <DateSection
                                        availableDays={availableDays}
                                        selectedDate={selectedDate}
                                        onDateSelect={handleDateSelect}
                                    />

                                    {selectedDate && (
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex-1 h-px bg-gray-200" />
                                            <ArrowRight
                                                className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                                                style={{ color: '#F7A619' }}
                                            />
                                            <div className="flex-1 h-px bg-gray-200" />
                                        </div>
                                    )}

                                    <TimeSection
                                        selectedDay={selectedDay}
                                        selectedTime={selectedTime}
                                        onTimeSelect={handleTimeSelect}
                                        isEnabled={!!selectedDate}
                                        isPastDate={isPastDate}
                                    />
                                </div>
                            ) : (
                                <SuccessState
                                    selectedDay={selectedDay}
                                    selectedTime={selectedTime}
                                    supervisorName={supervisorName}
                                />
                            )}
                        </div>

                        {!isBooked && (
                            <BookingFooter
                                selectedDate={selectedDate}
                                selectedTime={selectedTime}
                                selectedDay={selectedDay}
                                isLoading={
                                    resultBookAppointment?.isLoading ||
                                    requestNewDatesResult?.isLoading
                                }
                                onBooking={handleBooking}
                                isAllDatesPast={isAllDatesPast}
                                handleNewDateRequest={handleNewDateRequest}
                            />
                        )}
                    </>
                )}
            </div>
        </>
    )
}
