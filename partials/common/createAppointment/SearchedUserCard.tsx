// components
import {
    InitialAvatar,
    StudentJobId,
    Typography,
    useWorldwideStudentDataRestriction,
} from '@components'
import { Button } from '@components/buttons'
import { UserRoles } from '@constants'
import { useAddressInfo } from '@hooks'
import { ellipsisText } from '@utils'

export const SearchedUserCard = ({
    data,
    onClick,
    selected,
    selectedPerson,
}: any) => {
    const person = data[selectedPerson.toLocaleLowerCase()]
    const { hasPermission } = useWorldwideStudentDataRestriction({
        userId: data?.student?.rto?.user?.id,
    })

    const restrictData = !hasPermission && data?.role === UserRoles.STUDENT
    const { addressInfo } = useAddressInfo(person?.addressLine1 || '')
    const address = restrictData
        ? `${addressInfo?.suburb}, ${addressInfo?.state}, ${addressInfo?.postcode}, ${addressInfo?.country}`
        : person?.addressLine1

    return (
        <div
            className={`bg-gray-100 px-6 py-4 rounded-lg grid ${
                selectedPerson === 'Student' ? 'grid-cols-5' : 'grid-cols-4'
            }  gap-x-3 items-center`}
        >
            <div className="flex items-center relative">
                <div className="flex items-center gap-x-2">
                    <InitialAvatar name={data?.name} imageUrl={data?.avatar} />
                    <div>
                        <div className="flex items-center gap-x-1">
                            <Typography variant={'xs'}>
                                {data?.role === UserRoles.STUDENT
                                    ? person?.studentId
                                    : data?.id}
                            </Typography>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <Typography variant={'label'} color={'gray'}>
                                <span className="font-semibold">
                                    {restrictData ? (
                                        <StudentJobId
                                            studentJobId={
                                                person?.studentMaskedId
                                            }
                                        />
                                    ) : (
                                        data?.name
                                    )}
                                </span>
                            </Typography>
                        </div>
                        {!restrictData && (
                            <div className="flex items-center gap-x-2">
                                <Typography
                                    variant={'muted'}
                                    color={'text-gray-500'}
                                >
                                    {data?.email}
                                </Typography>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/*  */}
            <div>
                <Typography variant={'xs'} color={'text-gray-400'}>
                    Address
                </Typography>
                <div title={address}>
                    <Typography variant={'label'} color={'text-gray-700'}>
                        {ellipsisText(address, 25)}
                    </Typography>
                </div>
            </div>

            {/*  */}
            {data?.role === 'student' && (
                <div>
                    <Typography variant={'xs'} color={'text-gray-400'}>
                        RTO
                    </Typography>
                    <Typography variant={'label'} color={'text-gray-700'}>
                        {person?.rto?.user?.name}
                    </Typography>
                </div>
            )}

            {/*  */}
            {/* <div className="bg-primary-light px-5 py-1 flex items-center gap-x-2 rounded">
                <BsDot className="text-primary" />
                <Typography variant={'xs'} color={'text-primary'}>
                    Request Sent
                </Typography>
            </div> */}
            <div className="ml-auto">
                <Button
                    onClick={() => {
                        onClick()
                    }}
                    text={selected === data?.id ? 'Selected' : 'Select'}
                    outline={selected !== data?.id}
                />
            </div>
        </div>
    )
}
