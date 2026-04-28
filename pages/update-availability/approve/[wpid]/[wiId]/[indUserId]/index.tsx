import moment from 'moment'
import { SiteLayout } from '@layouts'
import { SubAdminApi } from '@queries'
import { ReactElement, useEffect, useState } from 'react'
import { useNotification } from '@hooks'
import { useRouter } from 'next/router'
import { WorkplaceCurrentStatus } from '@utils'
import { CgLock, CgMail } from 'react-icons/cg'
import { FaGraduationCap } from 'react-icons/fa'
import { BiUserCheck, BiUserX } from 'react-icons/bi'
import { Button, Card, LoadingAnimation, TechnicalError } from '@components'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@components/ui/dialog'
import { InterviewAvailability } from '@partials/rto-v2/industry-detail/components/ProfileEssentials/components/InterviewAvailability'
import { useAppDispatch } from '@redux/hooks'
import { setIndustryDetail } from '@redux/slice/industry.slice'
import { Industry } from '@types'

const ApproveRequestPage = () => {
    const router = useRouter()
    const { notification } = useNotification()
    const dispatch = useAppDispatch()
    const [showAvailabilityModal, setShowAvailabilityModal] = useState(false)
    // dispatch(setIndustryDetail(industryData))

    useEffect(() => {
        if (!router.isReady) return

        const { wiId, indUserId } = router.query

        if (wiId) {
            // Dispatching an object that mirrors the structure used in the selector
            dispatch(
                setIndustryDetail({
                    id: Number(wiId),
                    user: {
                        id: Number(indUserId),
                    },
                } as unknown as Industry)
            )
        }
    }, [router.isReady, router.query?.wiId, router.query?.indUserId, dispatch])

    return (
        <div>
            {/* <Dialog
                open={showAvailabilityModal}
                onOpenChange={setShowAvailabilityModal}
            >
                <DialogContent className="max-w-2xl max-h-[90vh] bg-[#F8FAFC] border-none shadow-2xl p-0 flex flex-col">
                    <DialogHeader className="bg-primaryNew p-6 border-b border-white/10 rounded-t-lg shrink-0">
                        <div className="text-xl font-bold text-white flex items-center gap-3">
                            <FaGraduationCap className="w-6 h-6 opacity-80" />
                            Setup Interview Availability
                        </div>
                        <p className="text-white/70 text-sm mt-1">
                            Please set up interview availability to proceed with
                            approval
                        </p>
                    </DialogHeader> */}

            <div className="p-6 max-w-3xl mx-auto overflow-y-auto flex-1 space-y-4">
                <div className="">
                    <div className="text-xl font-bold text-primaryNew flex items-center gap-3">
                        <FaGraduationCap className="w-6 h-6 text-primaryNew" />
                        Setup Interview Availability
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                        Please set up interview availability to proceed with
                        approval
                    </p>
                </div>
                <InterviewAvailability
                    isTemporary
                    workplaceId={Number(router?.query?.wpid)}
                    onSuccess={() => {
                        router.push('/')
                    }}
                    externalHasPermission
                />
            </div>
            {/* </DialogContent>
            </Dialog> */}
        </div>
    )
}

export default ApproveRequestPage
