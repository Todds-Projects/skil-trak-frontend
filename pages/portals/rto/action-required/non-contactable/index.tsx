import {
    Button,
    Card,
    LoadingAnimation,
    TechnicalError,
    TextInput,
} from '@components'
import { ConfigTabs, TabConfig } from '@components/ConfigTabs/ConfigTabs'
import { RtoLayoutV2 } from '@layouts'
import { ActionRequiredHeader, Title } from '@partials/rto-v2/components'
import { FilteredStudents, NonContactableStudents } from '@partials/rto/student'
import { RtoApi, useGetNonContactableStudentsListQuery } from '@queries'
import { checkFilteredDataLength } from '@utils'
import debounce from 'lodash/debounce'
import { Clock, FileText, RotateCcw, UserCheck, UserX } from 'lucide-react'
import { useRouter } from 'next/router'
import { ReactElement, useCallback, useEffect, useState } from 'react'

const ActiveNonContactable = () => <NonContactableStudents params={`active:${true}`} />
const ExpiredNonContactable = () => (
    <NonContactableStudents params={`expired:${true}`} />
)

export const NonContactablePage = () => {
    const router = useRouter()
    const [page, setPage] = useState(1)
    const [itemPerPage, setItemPerPage] = useState(50)

    const [studentId, setStudentId] = useState<any | null>(null)
    const [studentIdValue, setStudentIdValue] = useState<string>('')

    const [studentName, setStudentName] = useState<any | null>(null)
    const [studentNameValue, setStudentNameValue] = useState<string>('')

    useEffect(() => {
        setPage(Number(router.query.page || 1))
        setItemPerPage(Number(router.query.pageSize || 50))
    }, [router])

    const count = RtoApi.Students.useCount()

    const filteredStudents = useGetNonContactableStudentsListQuery(
        {
            search: `${JSON.stringify({
                ...studentId,
                ...studentName,
            })
                .replaceAll('{', '')
                .replaceAll('}', '')
                .replaceAll('"', '')
                .trim()}`,
            skip: itemPerPage * page - itemPerPage,
            limit: itemPerPage,
        },
        {
            skip: !Object.keys({
                ...(studentId?.studentId ? studentId : {}),
                ...(studentName?.name ? studentName : {}),
            }).length,
        }
    )

    const tabsConfig: TabConfig[] = [
        {
            value: 'active',
            label: 'Active Non Contactable',
            icon: UserCheck,
            count: count?.data?.activeNonContactable || 0,
            component: ActiveNonContactable,
        },
        {
            value: 'expired',
            label: 'Expired Non Contactable',
            icon: Clock,
            count: count?.data?.expiredNonContactable || 0,
            component: ExpiredNonContactable,
        },
    ]

    const delayedNameSearch = useCallback(
        debounce((value) => {
            setStudentName({ name: value })
        }, 700),
        []
    )

    const delayedIdSearch = useCallback(
        debounce((value) => {
            setStudentId({ studentId: value })
        }, 700),
        []
    )

    const handleClear = () => {
        setStudentIdValue('')
        setStudentId(null)
        setStudentNameValue('')
        setStudentName(null)
    }

    const filteredDataLength = checkFilteredDataLength({
        ...(studentId?.studentId ? studentId : {}),
        ...(studentName?.name ? studentName : {}),
    })

    return (
        <div className="space-y-4">
            <ActionRequiredHeader
                icon={UserX}
                title="Non-Contactable Students"
                description="List of students marked as non-contactable"
                gradientFrom="red-500"
                gradientTo="red-700"
                iconGradient="from-red-500 to-red-700"
                urgentCount={count?.data?.activeNonContactable || 0}
                UrgentIcon={UserX}
                urgentLabel="Total Active"
            />

            <Card
                noPadding
                className="border border-border/50 shadow-premium-lg mt-5"
            >
                <div className="border-b p-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <Title
                            Icon={FileText}
                            title="Filter Students"
                            description="Filter and search through non-contactable student records"
                        />
                        <div className="flex items-center gap-2">
                            <div className="w-60">
                                <TextInput
                                    name={'studentId'}
                                    placeholder={'Search by Student Id'}
                                    value={studentIdValue}
                                    onChange={(e: any) => {
                                        setStudentIdValue(e.target.value)
                                        delayedIdSearch(e.target.value)
                                    }}
                                    showError={false}
                                />
                            </div>
                            <div className="w-60">
                                <TextInput
                                    name={'name'}
                                    placeholder={'Search by Student Name'}
                                    value={studentNameValue}
                                    onChange={(e: any) => {
                                        setStudentNameValue(e.target.value)
                                        delayedNameSearch(e.target.value)
                                    }}
                                    showError={false}
                                />
                            </div>

                            <Button
                                outline
                                onClick={handleClear}
                                className="flex items-center gap-x-2 h-10"
                                disabled={!studentIdValue && !studentNameValue}
                            >
                                <RotateCcw className="w-4 h-4" />
                                Clear
                            </Button>
                        </div>
                    </div>
                </div>

                <div>
                    {filteredDataLength && filteredStudents.isError && (
                        <TechnicalError />
                    )}
                    {filteredDataLength ? (
                        filteredStudents.isLoading ? (
                            <LoadingAnimation />
                        ) : (
                            filteredStudents.isSuccess && (
                                <FilteredStudents
                                    setPage={setPage}
                                    itemPerPage={itemPerPage}
                                    student={filteredStudents}
                                    setItemPerPage={setItemPerPage}
                                />
                            )
                        )
                    ) : null}

                    {!filteredDataLength && (
                        <div className="p-4">
                            <ConfigTabs tabs={tabsConfig} />
                        </div>
                    )}
                </div>
            </Card>
        </div>
    )
}

NonContactablePage.getLayout = (page: ReactElement) => {
    return (
        <RtoLayoutV2
            titleProps={{
                Icon: UserX,
                title: 'Non-Contactable Students',
                description: 'List of students marked as non-contactable',
            }}
        >
            {page}
        </RtoLayoutV2>
    )
}

export default NonContactablePage
