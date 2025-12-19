import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IPauseSubscription, IPauseSubscriptionPayload } from '@/types/transaction';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface PauseSubscriptionProps {
    dialogKey: string;
    refetch: () => void;
}

const PauseSubscription: React.FC<PauseSubscriptionProps> = ({ dialogKey, refetch }) => {
    const { dialogs, onDialogChange, data } = useDialogStore();
    const [isLoading, setLoading] = useState(false);

    const handlePause = async () => {
        const subscriptionId = (data?.subscriptionId ?? data?.id) as string | undefined;
        if (!subscriptionId) {
            toast.error('No subscription found');
            return;
        }

        try {
            setLoading(true);
            await update<IPauseSubscriptionPayload, IPauseSubscription>('subscriptions/pause', subscriptionId, {});
            toast.success('Subscription paused successfully');
            refetch();
            onDialogChange(dialogKey, false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : String(error));
        } finally {
            setLoading(false);
        }
    };

    return (
           <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
            <DialogContent className="md:max-w-[440px] max-w-[350px] rounded-md">
                <DialogHeader>
                    <DialogTitle>Pause Subscription</DialogTitle>
                </DialogHeader>
                <div className="flex items-center gap-2">
                    <DialogDescription>Are you sure you want to pause this subscription? You can resume it at any time.</DialogDescription>
                    <LoadingButton onClick={() => handlePause()} isLoading={isLoading}>
                        Yes
                    </LoadingButton>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default PauseSubscription;
