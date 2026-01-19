import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { CalendarDays, X } from 'lucide-react';
import React from 'react';

interface DatePickerSelectProps {
    date?: Date;
    setDate: (date?: Date) => void;
    placeholder?: string;
    disabled?: boolean;
}

const DatePickerSelect = ({ date, setDate, placeholder = 'Pick a date', disabled }: DatePickerSelectProps) => {
    const [open, setOpen] = React.useState(false);

    const handleDateSelect = (selectedDate: Date | undefined) => {
        setDate(selectedDate);
        setOpen(false);
    };

    const handleClearDate = (e: React.MouseEvent) => {
        e.stopPropagation();
        setDate(undefined);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    // variant="outline"
                    disabled={disabled}
                    className={cn(
                        'h-10 flex gap-x-4 w-full text-current bg-white px-4 text-left rounded-xl border-input-border',
                        disabled && 'opacity-70',
                        !date && 'text-muted-foreground'
                    )}
                >
                    {date ? (
                        <div className="flex items-center gap-x-2">
                            <X className="size-5 hover:text-red-600 cursor-pointer" onClick={handleClearDate} />
                            <Typography variant="small">{dateUtil(date).format('dd/MM/yyyy')}</Typography>
                        </div>
                    ) : (
                        <Typography variant="small" className="text-input-placeholder text-gray-500">
                            {placeholder}
                        </Typography>
                    )}
                    <CalendarDays className="ml-auto size-4 text-current" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    initialFocus
                    defaultMonth={date}
                />
            </PopoverContent>
        </Popover>
    );
};

export default DatePickerSelect;
