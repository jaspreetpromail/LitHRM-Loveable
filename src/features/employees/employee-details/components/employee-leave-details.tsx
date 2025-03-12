


const EmployeeLeaveDetails=()=> {
    const leaves = [
        {
          id: '1',
          startDate: '29 jan',
          endDate: '1 feb',
          type: 'Emergency Leave',
          status: 'unpaid',
          deductionDays: '1',
          amount: 'INR 400.00',
        },
        {
          id: '2',
          startDate: '29 jan',
          endDate: '1 feb',
          type: 'Emergency Leave',
          status: 'unpaid',
          deductionDays: '1',
          amount: 'INR 400.00',
        },
        {
          id: '3',
          startDate: '29 jan',
          endDate: '1 feb',
          type: 'Emergency Leave',
          status: 'unpaid',
          deductionDays: '1',
          amount: 'INR 400.00',
        },
      ];    

  return (  
      <table className="md:w-full w-max text-left">
              <thead className="text-[#6D757D] text-sm">
                <tr className="h-14 border-b">
                  <th className="p-2 font-thin">Duration</th>
                  <th className="p-2 font-thin">Type</th>
                  <th className="p-2 font-thin">Status</th>
                  <th className="p-2 font-thin">Deduction Days & Amt.</th>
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
        </table>
 
  )
}

export default EmployeeLeaveDetails;
