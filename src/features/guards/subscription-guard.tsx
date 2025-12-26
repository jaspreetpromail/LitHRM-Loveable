import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, useProfileStore, } from '@/stores';
import { get } from '@/http/generic-api';
import { Typography } from '@/components/common/typography';
import { ShieldCheck, Loader2, CloudCog } from 'lucide-react';
import MainLayout from '../layouts/main-layout';
import { ISubscription } from '@/types/subscription';
import { useSubscriptionStore } from '@/stores/subscription';

const SubscriptionGuard = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuthStore();
    const location = useLocation();
    const { filters: profileFilters } = useProfileStore();
    const currentProfile = profileFilters?.currentProfile;
    const { setSubscription, isSubscriptionActive, isSubscriptionExpired, isSubscriptionCancelled } = useSubscriptionStore();
    const [currentSubscription, setCurrentSubscription] = useState<ISubscription | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const code = user?.role?.code;

    if (code !== 'ORGANIZATION') {
        return <>{children}</>
    }

    const fetchSubscription = async () => {
        try {
            setIsLoading(true);
            const subscription = await get<ISubscription>('subscriptions/my', undefined, undefined, false);
            setCurrentSubscription(subscription);
            setSubscription(subscription?.status);
        } catch (error) {
            setCurrentSubscription(null);
            setSubscription('none');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscription();
    }, [user, currentProfile]);

    if (isLoading && code !== 'ORGANIZATION' && !isSubscriptionActive) {
        return <CheckingSubscription />;
    }

    if (!isLoading && (!currentSubscription || isSubscriptionExpired || isSubscriptionCancelled)) {
        if (code === 'ORGANIZATION' && (!isSubscriptionActive || isSubscriptionCancelled)) {
            return <Navigate to="/organization/plans" replace state={{ from: location }} />;
        }
    }

    return <>{children}</>;
};

const CheckingSubscription = () => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-white via-neutral-100 to-neutral-200 backdrop-blur-md">
            <div className="shadow-xl flex flex-col items-center justify-center rounded-2xl bg-white px-8 py-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <ShieldCheck className="h-6 w-6" />
                </div>
                <Typography variant="h5" className="mt-4 text-lg font-semibold text-primary">
                    Verifying Access
                </Typography>
                <Typography variant="body" className="mt-1 text-sm text-neutral-600">
                    Checking your subscription status...
                </Typography>
                <Loader2 className="mt-5 h-5 w-5 animate-spin text-primary" />
            </div>
        </div>
    );
};

export default SubscriptionGuard;

const SubscriptionGuardedLayout = ({ children }: { children: ReactNode }) => {
    return (
        <SubscriptionGuard>
            <MainLayout>{children}</MainLayout>
        </SubscriptionGuard>
    );
};

export { SubscriptionGuardedLayout };
