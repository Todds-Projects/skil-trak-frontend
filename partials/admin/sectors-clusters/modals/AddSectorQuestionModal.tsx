import {
    Button,
    ShowErrorNotifications,
    TextArea,
    TextInput,
} from '@components'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@components/ui'
import { useNotification } from '@hooks'
import { AdminApi } from '@queries'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

export const AddSectorQuestionModal = ({
    isAddDialogOpen,
    setIsAddDialogOpen,
}: any) => {
    const router = useRouter()
    const secId = router.query.id
    const [addQuestion, addQuestionResult] =
        AdminApi.SectorClusters.useAddSectorQuestion()
    const { notification } = useNotification()
    const methods = useForm({
        mode: 'all',
        defaultValues: {
            title: '',
            question: '',
            example: '',
        },
    })

    const { reset } = methods

    useEffect(() => {
        if (addQuestionResult.isSuccess) {
            notification.success({
                title: 'Question Added',
                description: 'Question Added Successfully',
            })
            setIsAddDialogOpen(false)
            reset()
        }
    }, [addQuestionResult.isSuccess])

    useEffect(() => {
        if (!isAddDialogOpen) {
            reset()
        }
    }, [isAddDialogOpen])

    const onSubmit = (data: any) => {
        addQuestion({ ...data, sectorId: secId })
    }

    return (
        <>
            <ShowErrorNotifications result={addQuestionResult} />
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                    <Button
                        variant="secondary"
                        Icon={Plus}
                        text="Add Custom Question"
                        outline
                    />
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add Custom Question</DialogTitle>
                        <DialogDescription>
                            Create a custom prerequisite question for this
                            sector
                        </DialogDescription>
                    </DialogHeader>
                    <FormProvider {...methods}>
                        <form
                            className="mt-2 w-full"
                            onSubmit={methods.handleSubmit(onSubmit)}
                        >
                            <div className="py-4">
                                <div>
                                    <TextInput
                                        name="title"
                                        label={'Question Title'}
                                        placeholder="e.g., Direct Support Environment"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <TextArea
                                        name="question"
                                        label={'Question'}
                                        placeholder="Enter the question text..."
                                        rows={3}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <TextArea
                                        name="example"
                                        label={'Examples (Optional)'}
                                        placeholder="e.g., Examples: hoists, mobility aids..."
                                        rows={2}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    variant="error"
                                    onClick={() => setIsAddDialogOpen(false)}
                                    outline
                                    text="Cancel"
                                />
                                <Button
                                    text="Add Question"
                                    variant="primaryNew"
                                    submit
                                    loading={addQuestionResult.isLoading}
                                />
                            </DialogFooter>
                        </form>
                    </FormProvider>
                </DialogContent>
            </Dialog>
        </>
    )
}
