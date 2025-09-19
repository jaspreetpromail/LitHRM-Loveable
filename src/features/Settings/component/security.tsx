import { Typography } from '@/components/common/typography';
import { Pencil } from 'lucide-react';

const SecurityTab = () => {
  return (
    <main>
      {/* Password Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <Typography variant="h5" className="font-medium mb-8">
          Password Details
        </Typography>
        <div className="flex justify-between ">
          <div className="space-y-3">
            <div className="flex justify-between items-center w-full space-x-40">
              <Typography variant="table" className="text-sm text-gray-600">
                Password
              </Typography>
              <Typography variant="table" className="font-medium">
                ********
              </Typography>
            </div>
            <div className="flex justify-between items-center w-full space-x-40">
              <Typography variant="table" className="text-xs text-gray-500 mt-1">
                Last Updated
              </Typography>
              <Typography variant="table" className="text-xs text-gray-500 mt-1">
                14 days ago
              </Typography>
            </div>
          </div>
          <button className="flex items-center justify-center gap-2 px-3 border text-gray-700 text-sm rounded-lg hover:bg-gray-100 transition-colors">
            Change Password
            <Pencil className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Devices Section */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <Typography variant="h5" className="font-medium mb-4">
          Devices and Browser Sessions
        </Typography>

        {/* Active Session */}
        <div className="flex justify-between items-center p-4 border rounded-lg mb-3 border-green-300">
          <div className="flex items-center gap-4">
            <img src="/images/windows.png" alt="" className="h-6 w-6" />
            <div>
              <Typography variant="body-small" className="font-medium flex items-center gap-2">
                New sign-in on Windows
                <span className="text-xs bg-green-100 text-green-500 px-2 py-1 rounded-full">Active</span>
              </Typography>
              <Typography variant="table" className="text-gray-500">
                Lafayette, California • 3:31 PM
              </Typography>
            </div>
          </div>
          <button className="flex gap-1 items-center px-3 py-2 text-red-600 bg-red-100 rounded-lg text-sm hover:bg-red-200">
            Terminate Session
            <img src="/images/xmark.svg" alt="" className="h-4 w-4" />
          </button>
        </div>

        {[
          { device: 'New sign-in on Mac', icon: '/images/mac-os-logo.png' },
          { device: 'New sign-in on Windows', icon: '/images/windows.png' },
          { device: 'New sign-in on Windows', icon: '/images/windows.png' },
          { device: 'New sign-in on Windows', icon: '/images/windows.png' },
        ].map((session, i) => (
          <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg mb-3">
            <div className="flex items-center gap-4">
              <img src={session.icon} alt="" className="h-6 w-6" />
              <div>
                <Typography variant="body-small" className="font-medium">
                  {session.device}
                </Typography>
                <Typography variant="table">Lafayette, California • 3:31 PM</Typography>
              </div>
            </div>
            <button className="px-3 py-2 text-sm text-gray-600 rounded-lg bg-gray-100">Session Ended</button>
          </div>
        ))}
      </div>
    </main>
  );
};

export default SecurityTab;
