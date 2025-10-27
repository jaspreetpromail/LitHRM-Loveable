import { Typography } from '@/components/common/typography';
import toast from 'react-hot-toast';
import { ServerPageModel } from '@/http/contracts';
import { get, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useSecurityStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IUserSessionsResponse } from '@/types/security';
import { format } from 'date-fns';
import { Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import ChangePassword from './change-password';

const SecurityTab = () => {
  const { entities, setFilters, setEntities, reset } = useSecurityStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();
  const user = useAuthStore((store) => store.user);
  const { dialogs, onDialogChange } = useDialogStore();
  const [terminatingId, setTerminatingId] = useState<string | null>(null);
  const [endedSessions, setEndedSessions] = useState<Record<string, boolean>>({});

  const fetch = async () => {
    try {
      if (!hasPermission('sessions', 'getSessions')) return;
      setLoading(true);
      if (!user?.id) return;

      const response = await get<ServerPageModel<IUserSessionsResponse>>(`sessions/${user.id}`);
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error fetching user sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  useEffect(() => {
    return () => {
      setFilters({});
      reset();
    };
  }, []);

 const handleTerminateSession = async (id: string) => {
  if (!id) return;
  if (!hasPermission('sessions', 'terminateSession')) return;
  try {
    setTerminatingId(id);
    await update<any, any>('sessions/terminate', id, {});
    setEndedSessions((prev) => ({ ...prev, [id]: true }));
    await fetch();
    toast.success('Session terminated');
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message || 'Failed to terminate session';
    toast.error(msg);
  } finally {
    setTerminatingId(null);
  }
};

  return (
    <main className="px-4 sm:px-0">
      {/* Password Section */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-6">
        <Typography variant="h5" className="font-medium mb-6 sm:mb-8">
          Password Details
        </Typography>
        <div className="flex flex-col lg:flex-row lg:justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className="flex justify-between items-center w-full md:w-[50%] sm:space-x-40">
              <Typography variant="table" className="text-sm text-gray-600">
                Password
              </Typography>
              <Typography variant="table" className="font-medium">
                ********
              </Typography>
            </div>
            <div className="flex justify-between items-center w-full md:w-[50%] sm:space-x-40">
              <Typography variant="table" className="text-xs text-gray-500 mt-1">
                Last Updated
              </Typography>
              <Typography variant="table" className="text-xs text-gray-500 mt-1">
                14 days ago
              </Typography>
            </div>
          </div>
          {hasPermission('users', 'resetPassword') && (
            <button
              onClick={() => onDialogChange('change-password', true, { id: user?.id })}
              className="flex items-center justify-center gap-2 px-3 py-2 border text-gray-700 text-sm rounded-lg hover:bg-gray-100 transition-colors w-full sm:w-auto lg:w-auto"
            >
              Change Password
              <Pencil className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Devices Section */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        <Typography variant="h5" className="font-medium mb-4">
          Devices and Browser Sessions
        </Typography>

        {loading && (
          <Typography variant="body-small" className="text-gray-500">
            Loading sessions...
          </Typography>
        )}

        {!loading && entities?.length > 0
          ? entities.map((session: any, i: number) => {
              const sid = session.id || session._id || session.sessionId || '';
              const status = (session.status || '').toString().toLowerCase();
              const isActive = status === 'active' && !endedSessions[sid];
              const formattedTime = session.createdAt ? format(new Date(session.createdAt), 'hh:mm a') : '';
              // const location = `${session.location.city || ''}${session.location.country ? `, ${session.location.country}` : ''}`;

              return (
                <div
                  key={sid || i}
                  className={`lg:flex lg:gap-4 sm:justify-between sm:items-center p-4 overflow-auto no-scrollbar rounded-lg mb-3 gap-3 sm:gap-0 ${
                    isActive ? 'border border-green-300' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <img src={session.deviceIcon || '/images/windows.png'} alt="" className="h-6 w-6 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <Typography
                        variant="body-small"
                        className="font-medium flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2"
                      >
                        <Typography variant="body" className="truncate">
                          {`New sign-in on ${session.deviceType?.replace(/,\s*/g, ' ')}`}
                        </Typography>
                        {isActive && (
                          <Typography
                            variant="table"
                            className="text-xs bg-green-100 text-green-500 px-2 py-1 rounded-full w-fit"
                          >
                            {session.status}
                          </Typography>
                        )}
                      </Typography>

                      <div className="flex gap-2">
                        <Typography variant="table" className="text-gray-500 text-xs sm:text-sm">
                          {session.location.city && `${session.location.city},`}
                        </Typography>
                        <Typography variant="table" className="text-gray-500 text-xs sm:text-sm">
                          {session.location.country}
                        </Typography>
                        <Typography variant="table" className="text-gray-500 text-xs sm:text-sm">
                          • {formattedTime}
                        </Typography>
                      </div>
                    </div>
                  </div>
                  {isActive ? (
                    <button
                      disabled={terminatingId === sid || !hasPermission('sessions', 'terminateSession')}
                      onClick={() => handleTerminateSession(sid)}
                      className={`flex items-center justify-center px-3 py-2 rounded-lg text-sm w-full sm:w-auto flex-shrink-0 ${
                        terminatingId === sid
                          ? 'bg-red-200 text-red-400 cursor-not-allowed'
                          : 'text-red-600 bg-red-100 hover:bg-red-200'
                      }`}
                    >
                      {terminatingId === sid ? 'Terminating...' : 'Terminate Session'}
                      <img src="/images/xmark.svg" alt="" className="h-4 w-4 ml-2" />
                    </button>
                  ) : (
                    <button className="px-3 py-2 text-sm text-gray-600 rounded-lg bg-gray-100 w-full sm:w-auto flex-shrink-0">
                      Session Ended
                    </button>
                  )}
                </div>
              );
            })
          : !loading && (
              <Typography variant="body-small" className="text-gray-500">
                No active sessions found
              </Typography>
            )}
      </div>
      {dialogs['change-password'] && <ChangePassword dialogKey="change-password" />}
    </main>
  );
};

export default SecurityTab;
