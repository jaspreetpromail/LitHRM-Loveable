import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';

const SalaryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);

  //   const fetch = async () => {
  //     try {
  //       setLoading(true);
  //       const response = await get<IEmployee>('profiles', { id });
  //       if (response) setEmployee(response);
  //     } catch (error) {
  //       toast.error('Unable get Employee');
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   useEffect(() => {
  //     fetch();
  //   }, [id]);

  const salaryDetail = [
    {
        id: 1,
        employeeId: 'A001',
        fullName: 'Johnson Swiss',
        month: 'April',
        fromDate: '01-04-2025',
        toDate: '30-04-2025',
        basicPay: '50,000',
        hra: '20,000',
        conveyanceAllowance: '3,000',
        projectAllowance: '5,000',
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Salary Detail</HeaderPageTitle>
      </Header>
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div
          className={cn(
            'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          {salaryDetail.map((salary) => (
            <div key={salary.id}>
              <div className="flex gap-4 items-center pl-10 my-8">
                
                <div className="flex flex-col">
                  <Typography variant="body" className="font-bold">
                    {salary.employeeId}
                  </Typography>
                  <Typography variant="body">{salary?.fullName || 'N/A'}</Typography>
                </div>
              </div>
              <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-7 gap-y-8 gap-x-4 px-10">
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    Month
                  </Typography>
                  <Typography variant="small"> {salary?.month || 'N/a'}</Typography>
                </div>
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    From Date
                  </Typography>
                  <Typography variant="small"> {salary?.fromDate || 'N/A'}</Typography>
                </div>
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    To Date
                  </Typography>
                  <Typography variant="small"> {salary?.toDate}</Typography>
                </div>
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    Basic Pay
                  </Typography>
                  <Typography variant="small"> {salary?.basicPay}</Typography>
                </div>
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    HRA
                  </Typography>
                  <Typography variant="small">{salary?.hra}</Typography>
                </div>
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    Conveyance Allowance
                  </Typography>
                  <Typography variant="small"> {salary?.conveyanceAllowance || 'N/A'}</Typography>
                </div>
                <div>
                  <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                    Project Allowance
                  </Typography>
                  <Typography variant="small"> {salary?.projectAllowance || 'N/A'}</Typography>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Fragment>
  );
};

export default SalaryDetail;
