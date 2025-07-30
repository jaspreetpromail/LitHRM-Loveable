// import Loader from '@/components/common/loaders/loader';
// import SEO from '@/components/common/seo';
// import { Calendar } from '@/components/ui/calendar';
// import EntitiesNotFound from '@/features/shared/entities-not-found';
// import Header, { HeaderPageTitle } from '@/features/shared/header';
// import Pagination from '@/features/shared/pagination';
// import { search } from '@/http/generic-api';
// import { useHolidaysStore, useSidebarStore } from '@/stores';
// import { IHoliday } from '@/types/leaves';
// import cn from '@/utils/cn';
// import { dateUtil } from '@/utils/date';
// import { Fragment, useEffect, useState } from 'react';

// const EmployeeCalendar = () => {
//   const { expanded } = useSidebarStore();
//   const [loading, setLoading] = useState<boolean>(false);
//   const {
//     entities: items,
//     filters,
//     setEntities,
//     pageNo,
//     pageSize,
//     totalRecords,
//     setPageNumber,
//     setPageSize,
//     isNextDisabled,
//     isPrevDisabled,
//   } = useHolidaysStore();

//   const fetch = async () => {
//     try {
//       setLoading(true);
//       const response = await search<IHoliday>('holidays', {
//         pageNo,
//         pageSize,
//         query: { ...filters },
//       });
//       if (response) {
//         setEntities(response);
//       }
//     } catch (error) {
//       console.error('Error', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetch();
//   }, [pageNo, pageSize, filters]);

//   return (
//     <Fragment>
//       <Header>
//         <HeaderPageTitle>Calender</HeaderPageTitle>
//         <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
//       </Header>
//       <SEO title="Calendar | Bteam" description="Calendar page for Bteam" name="Bteam" type="webapp" />

//       <Fragment>
//         <div
//           className={cn(
//             'bg-white shadow-lg h-[calc(100dvh-120px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-120px)] lg:h-[calc(100dvh-120px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
//             expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
//           )}
//         >
//           <table className="md:w-full w-max text-left">
//             <thead className="text-[#a9abac] text-xs">
//               <tr className="h-12 border-b">
//                 <th className="pl-6 p-2 font-thin w-2/6">On Date</th>
//                 <th className="p-2 font-thin w-2/6">Day</th>
//                 <th className="p-2 font-thin w-2/6">Reason</th>
//                 <th className="pr-8 p-2 font-thin text-end">Type</th>
//               </tr>
//             </thead>
//             <tbody className="">
//               {loading ? (
//                 <tr>
//                   <td colSpan={4}>
//                     <div className="h-96 flex justify-center items-center">
//                       <Loader />
//                     </div>
//                   </td>
//                 </tr>
//               ) : (
//                 items.map((item) => (
//                   <tr key={item.id} className=" hover:bg-[#F2F2F2]">
//                     <td className="p-2 pl-6 text-[#4a4949] text-xs w-2/6">
//                       {dateUtil(item?.date).format('MMM-dd-yyyy')}
//                     </td>

//                     <td className="p-2">
//                       <span className="text-[#4a4949] text-xs w-2/6">{dateUtil(item.date).format('EEEE')}</span>
//                     </td>

//                     <td className="p-2 w-3/12">
//                       <span className="text-[#4a4949] text-xs w-2/6">{item.reason}</span>
//                     </td>

//                     <td className="p-2 pr-5 flex justify-end">
//                       <div
//                         className={cn('p-2 text-xs w-max px-4 py-2 rounded-3xl', {
//                           'text-[#F35162] bg-[#fedde0]': item.type === 'holiday',
//                           'text-[#007BFF] bg-[#d3e7fa]': item.type === 'earlyLeave',
//                           'text-[#6C757D] bg-[#E9ECEF]': item.type === 'officeCelebration',
//                         })}
//                       >
//                         {item.type}
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//               {items.length === 0 && (
//                 <tr>
//                   <td align="center" colSpan={4}>
//                     <EntitiesNotFound name="Holidays" />
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </Fragment>
//       <Pagination
//         pageNo={pageNo}
//         pageSize={pageSize}
//         totalRecords={totalRecords}
//         isNextDisabled={isNextDisabled}
//         isPrevDisabled={isPrevDisabled}
//         setPageNumber={setPageNumber}
//         setPageSize={setPageSize}
//       />
//     </Fragment>
//   );
// };

// export default EmployeeCalendar;
