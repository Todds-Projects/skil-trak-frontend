import {
    Button,
    ShowErrorNotifications,
    useShowErrorNotification,
} from '@components'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@components/ui/dialog'
import { CheckSquare } from 'lucide-react'

import { RtoV2Api } from '@queries'
import { useNotification } from '@hooks'
import { useState } from 'react'
import { ConfirmationSource } from '@types'
import { ConfirmationSourceSelect } from './components/ConfirmationSourceSelect'

interface ConfirmHighlightedTasksModalProps {
    isOpen: boolean
    onClose: () => void
    taskId: number
    industryId: number
    showNotAvailable?: boolean
    confirmationDetailId?: number
}

export function ConfirmHighlightedTasksModal({
    isOpen,
    onClose,
    taskId,
    industryId,
    showNotAvailable = true,
    confirmationDetailId,
}: ConfirmHighlightedTasksModalProps) {
    const [confirmHighlightedTask, confirmHighlightedTaskResult] =
        RtoV2Api.Industries.useConfirmHighlightedTask()
    const { notification } = useNotification()
    const showErrorNotifications = useShowErrorNotification()
    const [confirmationSource, setConfirmationSource] =
        useState<ConfirmationSource>(ConfirmationSource.EMAIL)

    const handleConfirm = async (isConfirmed: boolean = true) => {
        try {
            await confirmHighlightedTask({
                industryId,
                taskId,
                confirmationSource,
                isConfirmed,
                confirmationDetailId,
            }).unwrap()

            notification.success({
                title: isConfirmed ? 'Task Confirmed' : 'Task Marked Not Available',
                description: isConfirmed
                    ? 'Highlighted task has been successfully confirmed.'
                    : 'Highlighted task has been marked as Not Available.',
            })
            onClose()
        } catch (error) {
            showErrorNotifications({ isError: true, error })
        }
    }
    return (
        <>
            <ShowErrorNotifications result={confirmHighlightedTaskResult} />
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="max-w-xl!">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <CheckSquare className="w-5 h-5 text-primary" />
                            Confirm Task
                        </DialogTitle>
                        <DialogDescription>
                            How did you confirm this highlighted task? Please
                            select a confirmation method below.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-2">
                        <ConfirmationSourceSelect
                            selectedSource={confirmationSource}
                            onSelect={setConfirmationSource}
                        />
                    </div>

                    <DialogFooter className="sm:justify-end gap-2">
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        {showNotAvailable && (
                            <Button
                                onClick={() => handleConfirm(false)}
                                variant="primary"
                                outline
                                className="border-red-200 text-red-600 hover:bg-red-50"
                                disabled={confirmHighlightedTaskResult.isLoading}
                            >
                                Mark as Not Available
                            </Button>
                        )}
                        <Button
                            onClick={() => handleConfirm(true)}
                            variant="primaryNew"
                            disabled={confirmHighlightedTaskResult.isLoading}
                            loading={confirmHighlightedTaskResult.isLoading}
                        >
                            Confirm Method
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
