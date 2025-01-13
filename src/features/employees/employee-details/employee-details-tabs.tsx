import React, { useState } from "react";

type Tab = {
  label: string;
  content: React.ReactNode;
};

type TabsProps = {
  tabs: Tab[];
};

const EmployeeDetailsTabs: React.FC<TabsProps> = ({ tabs }) => {

     const leaves=[
    {
        id:"1",
        startDate:"29 jan",
        endDate:"1 feb",
        type:"Emergency Leave",
        status:"unpaid",
        deductionDays:"1",
        amount:"INR 400.00",

    },
    {
        id:"2",
        startDate:"29 jan",
        endDate:"1 feb",
        type:"Emergency Leave",
        status:"unpaid",
        deductionDays:"1",
        amount:"INR 400.00",

    },
    {
        id:"3",
        startDate:"29 jan",
        endDate:"1 feb",
        type:"Emergency Leave",
        status:"unpaid",
        deductionDays:"1",
        amount:"INR 400.00",

    },
  ]

  const [activeTab, setActiveTab] = useState(0);

  return (
    <div>
      <div className="flex border-gray-200">
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === index
                ? "text-blue-500 border-b-2 border-blue-500"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-4">
           
        {tabs[activeTab]?.label === 'Salary Details' &&  <table className="md:w-full w-max text-left">
              <thead className="text-[#6D757D] text-sm">
                <tr className="h-14 border-b">
                  <th className="p-2">Duration</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Deduction Days & Amt.</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-[#F2F2F2]">
                    <td className="p-2">
                      <div className="flex gap-3 items-center">
                        <img className="" src="/images/sidebar-inactive/Calendar.svg" />

                          <span className="text-xs w-max">{leave?.startDate}</span>
                          <span>-</span>
                          <span className="text-xs w-max">{leave?.endDate}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <div className="flex text-xs items-center gap-3">
                       <span>{leave.type}</span>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="flex gap-1 items-center">
                        <span className="text-sm w-max text-red-600 bg-red-100 px-3 py-1 rounded-2xl">{leave?.status}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-3 items-center">
                        <span className="text-sm w-max text-red-600">{leave?.deductionDays}</span>
                        <span className="text-sm w-max text-red-600">={leave?.amount}</span>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
        </table> }
      </div>
    </div>
  );
};

export default EmployeeDetailsTabs;
