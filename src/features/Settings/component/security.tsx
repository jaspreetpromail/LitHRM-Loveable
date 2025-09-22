import { Typography } from '@/components/common/typography';
import { Pencil } from 'lucide-react';

const SecurityTab = () => {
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
          <button className="flex items-center justify-center gap-2 px-3 py-2 border text-gray-700 text-sm rounded-lg hover:bg-gray-100 transition-colors w-full sm:w-auto lg:w-auto">
            Change Password
            <Pencil className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Devices Section */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        <Typography variant="h5" className="font-medium mb-4">
          Devices and Browser Sessions
        </Typography>

        {/* Active Session */}
        <div className="lg:flex lg:gap-4 sm:justify-between sm:items-center p-4 border overflow-auto no-scrollbar rounded-lg mb-3 border-green-300 gap-3 sm:gap-0">
          <div className="flex items-center gap-4">
            <img src="/images/windows.png" alt="" className="h-6 w-6 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <Typography variant="body-small" className="font-medium flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="truncate">New sign-in on Windows</span>
                <span className="text-xs bg-green-100 text-green-500 px-2 py-1 rounded-full w-fit">Active</span>
              </Typography>
              <Typography variant="table" className="text-gray-500 text-xs sm:text-sm">
                Lafayette, California • 3:31 PM
              </Typography>
            </div>
          </div>
          <button className="flex items-center justify-center px-3 py-2 text-red-600 bg-red-100 rounded-lg text-sm hover:bg-red-200 w-full sm:w-auto flex-shrink-0">
            <span className="hidden sm:inline">Terminate Session</span>
            <span className="sm:hidden">Terminate</span>
            <img src="/images/xmark.svg" alt="" className="h-4 w-4" />
          </button>
        </div>

        {[
          { device: 'New sign-in on Mac', icon: '/images/mac-os-logo.png' },
          { device: 'New sign-in on Windows', icon: '/images/windows.png' },
          { device: 'New sign-in on Windows', icon: '/images/windows.png' },
          { device: 'New sign-in on Windows', icon: '/images/windows.png' },
        ].map((session, i) => (
          <div key={i} className="lg:flex lg:gap-4 sm:justify-between sm:items-center p-4 bg-gray-50 overflow-auto no-scrollbar rounded-lg mb-3 gap-3 sm:gap-0">
            <div className="flex items-center gap-4">
              <img src={session.icon} alt="" className="h-6 w-6 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <Typography variant="body-small" className="font-medium truncate">
                  {session.device}
                </Typography>
                <Typography variant="table" className="text-xs sm:text-sm">Lafayette, California • 3:31 PM</Typography>
              </div>
            </div>
            <button className="px-3 py-2 text-sm text-gray-600 rounded-lg bg-gray-100 w-full sm:w-auto flex-shrink-0">Session Ended</button>
          </div>
        ))}
      </div>
    </main>
  );
};

export default SecurityTab;