// import { Button } from '@/components/ui/button';
// import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
// import cn from '@/utils/cn';
// import { CalendarDays, X } from 'lucide-react';
// import { useState, useEffect } from 'react';
// import { Typography } from '../typography';
// import { dateUtil } from '@/utils/date';
// import { Calendar } from '@/components/ui/calendar';

// export type RangeValue = {
//   from?: Date;
//   to?: Date;
// };

// interface DatepickerProps {
//   initialState?: Date | RangeValue;
//   callback: (date?: Date | RangeValue) => void;
//   placeholder?: string;
//   mode?: 'single' | 'range';
//   className?: string;
// }

// const Datepicker: React.FC<DatepickerProps> = ({
//   initialState,
//   callback,
//   placeholder = 'Pick a Date',
//   mode = 'single',
//   className,
// }) => {
//   const [date, setDate] = useState<Date | RangeValue | undefined>(initialState);
//   const [open, setOpen] = useState(false);
//   const [isMobile, setIsMobile] = useState(false);

//   // Check if device is mobile
//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
    
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
    
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   const isRangeComplete = (val: Date | RangeValue | undefined): val is RangeValue =>
//     val !== undefined && typeof val === 'object' && 'from' in val && val.from !== undefined && val.to !== undefined;

//   const handleDateSelect = (val: Date | RangeValue | undefined) => {
//     setDate(val);
//     if (mode === 'single' || (mode === 'range' && isRangeComplete(val))) {
//       setOpen(false);
//     }
//     callback(val);
//   };

//   const handleClearDate = () => {
//     const clearedValue = mode === 'range' ? { from: undefined, to: undefined } : undefined;
//     setDate(clearedValue);
//     setOpen(false);
//     callback(clearedValue);
//   };

//   const renderLabel = () => {
//     if (!date) return placeholder;

//     if (mode === 'single' && date instanceof Date) {
//       // Shorter format for mobile
//       return isMobile 
//         ? dateUtil(date).format('dd/MM/yy')
//         : dateUtil(date).format('dd/MM/yyyy');
//     }

//     if (mode === 'range' && isRangeComplete(date)) {
//       const fromFormatted = isMobile 
//         ? dateUtil(date.from!).format('dd/MM/yy')
//         : dateUtil(date.from!).format('dd/MM/yyyy');
//       const toFormatted = isMobile 
//         ? dateUtil(date.to!).format('dd/MM/yy')
//         : dateUtil(date.to!).format('dd/MM/yyyy');
      
//       return isMobile 
//         ? `${fromFormatted} - ${toFormatted}`
//         : `${fromFormatted} - ${toFormatted}`;
//     }

//     return placeholder;
//   };

//   return (
//     <Popover open={open} onOpenChange={setOpen}>
//       <PopoverTrigger asChild>
//         <Button
//           variant="outline"
//           className={cn(
//             'h-10 flex gap-x-2 sm:gap-x-4 w-full sm:w-auto text-current bg-white px-3 sm:px-4 text-left font-normal rounded-xl border-white',
//             'min-w-0 max-w-full overflow-hidden',
//             className
//           )}
//         >
//           {date && renderLabel() !== placeholder ? (
//             <div className="flex items-center gap-x-1 sm:gap-x-2 min-w-0 flex-1">
//               <button
//                 type="button"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   handleClearDate();
//                 }}
//                 className="flex-shrink-0 hover:bg-gray-100 rounded-full p-0.5 transition-colors"
//               >
//                 <X className="size-3 sm:size-4" />
//               </button>
//               <Typography 
//                 variant="small" 
//                 className="truncate min-w-0 text-xs"
//               >
//                 {renderLabel()}
//               </Typography>
//             </div>
//           ) : (
//             <Typography 
//               variant="small" 
//               className="text-gray-400 truncate min-w-0 flex-1 text-xs"
//             >
//               {placeholder}
//             </Typography>
//           )}
//           <CalendarDays className="ml-auto text-gray-400 size-3 sm:size-4 text-current flex-shrink-0" />
//         </Button>
//       </PopoverTrigger>

//       <PopoverContent 
//         className={cn(
//           'w-auto p-2 sm:p-4 flex gap-2 sm:gap-4',
//           mode === 'range' && isMobile ? 'flex-col' : 'flex-row',
//           isMobile ? 'max-w-[95vw]' : ''
//         )} 
//         align={isMobile ? 'center' : 'start'}
//         side={isMobile ? 'bottom' : 'bottom'}
//       >
//         {mode === 'range' ? (
//           <>
//             <div className="flex-1">
//               <Typography 
//                 variant="small" 
//                 className="mb-1 sm:mb-2 block text-gray-400 text-xs"
//               >
//                 From
//               </Typography>
//               <Calendar
//                 mode="single"
//                 selected={date && 'from' in date ? date.from : undefined}
//                 onSelect={(val: Date | undefined) =>
//                   handleDateSelect({ from: val, to: date && 'to' in date ? date.to : undefined })
//                 }
//                 disabled={(d) => d > new Date() || d < new Date('1900-01-01')}
//                 initialFocus
//                 className={cn(
//                   isMobile && 'scale-90 origin-center'
//                 )}
//               />
//             </div>
//             <div className="flex-1">
//               <Typography 
//                 variant="small" 
//                 className="mb-1 sm:mb-2 block text-gray-400 text-xs"
//               >
//                 To
//               </Typography>
//               <Calendar
//                 mode="single"
//                 selected={date && 'to' in date ? date.to : undefined}
//                 onSelect={(val: Date | undefined) =>
//                   handleDateSelect({ from: date && 'from' in date ? date.from : undefined, to: val })
//                 }
//                 disabled={(d) =>
//                   d > new Date() || d < (date && 'from' in date && date.from ? date.from : new Date('1900-01-01'))
//                 }
//                 className={cn(
//                   isMobile && 'scale-90 origin-center'
//                 )}
//               />
//             </div>
//           </>
//         ) : (
//           <Calendar
//             mode="single"
//             selected={date instanceof Date ? date : undefined}
//             onSelect={(val: Date | undefined) => handleDateSelect(val)}
//             disabled={(d) => d > new Date() || d < new Date('1900-01-01')}
//             className={cn(
//               isMobile && 'scale-90 origin-center'
//             )}
//           />
//         )}
//       </PopoverContent>
//     </Popover>
//   );
// };

// export default Datepicker;