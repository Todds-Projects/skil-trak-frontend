import { Badge } from '@components/Badge'
import { Typography } from '@components/Typography'

export const StudentJobId = ({
    studentJobId,
    label,
}: {
    studentJobId?: string
    label?: string
}) => {
    if (!studentJobId) return '---'
    return (
        <div className="flex flex-col">
            {label && (
                <Typography variant="label" semibold>
                    {label}
                </Typography>
            )}
            <Badge
                text={studentJobId}
                variant="primaryNew"
                className="whitespace-pre w-fit mx-auto"
            />
        </div>
    )
}
