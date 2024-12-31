const Employees = () => {
  return (
    <div className="bg-[#dee0e2] h-[100%] rounded-lg border-none">
      <div className="flex justify-between p-5">
        <div className="flex flex-1 gap-5">
          <div className="relative">
            <input type="text" placeholder="Search..." className="h-11 p-3 w-[340px] rounded-lg shadow-md bg-white" />
            <span className="material-symbols-outlined text-[#C5C5C5] absolute right-3 top-3">search</span>
          </div>

          <div className="bg-[#FFFFFF] shadow-md h-11 w-[193px] pb-6 p-3 rounded-lg flex justify-between">
            <span className="text-[#C5C5C5] text-base">Filter</span>
            <span className="material-symbols-outlined text-[#C5C5C5]">menu</span>
          </div>
        </div>
        <div>
          <a href="/add-employee">
            <button
              type="submit"
              className="bg-gradient-to-b from-[#FEBE73] to-[#F28F1C] text-white p-6 rounded-lg h-10 flex items-center font-bold text-lg"
            >
              + Add Employee
            </button>
          </a>
        </div>
      </div>

      <div className="bg-[#FFFFFF] shadow-lg h-full pl-7 pr-10 rounded-lg">
        <table className="w-[100%] text-left">
          <thead className="text-[#6D757D] text-sm">
            <tr className="h-16 border-b py-4">
              <th>Details</th>
              <th>Designation</th>
              <th>Contact Details</th>
              <th>Joined on</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {/* {userData.map((user) => (
              <tr key={user.id} className="hover:bg-[#F2F2F2]">
                <td className=" py-4 w-14 text-sm text-bold mr-14 flex">
                  <img src="/images/blank-profile.webp" alt="" className="h-10 w-10 rounded-full mr-3" />
                  <span className="text-[#131313] text-sm">
                    <span className="font-bold mb-1">{user.employeeId || 'N/A'}</span>
                    <br />
                    <span className="text-nowrap">{user.fullName || 'N/A'}</span>
                  </span>
                </td>
                <td>
                  <span className="text-[#DC6465] text-sm">{user.designation || 'N/A'}</span>
                </td>
                <td>
                  <span className="text-[#131313] text-xs">{user.contact || 'N/A'}</span>
                  <br />
                  <span className="text-[#131313] text-xs">{user.email || 'N/A'}</span>
                </td>
                <td className="text-[#131313] items-center pb-2">
                  <span className="material-symbols-outlined text-[#676B70] mr-2">calendar_month</span>
                  <span className="text-[#131313] text-sm">{user.joiningDate || 'N/A'}</span>
                </td>
                <td>
                  <span className="material-symbols-outlined text-[#7E7E7E] h-2 w-2 mr-5">edit_square</span>
                  <button onClick={openModal}>
                    <span className="material-symbols-outlined text-[#7E7E7E] h-5 w-3">delete</span>
                  </button>
                </td>
              </tr>
            ))} */}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Employees;
