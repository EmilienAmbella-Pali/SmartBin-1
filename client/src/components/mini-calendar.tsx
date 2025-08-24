import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth } from "date-fns";

interface MiniCalendarProps {
  selectedDates: Date[];
  onDateSelect: (date: Date) => void;
  highlightColor?: string;
  className?: string;
}

export function MiniCalendar({ 
  selectedDates, 
  onDateSelect, 
  highlightColor = "bg-blue-500", 
  className = "" 
}: MiniCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const previousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const isDateSelected = (date: Date) => {
    return selectedDates.some(selectedDate => isSameDay(selectedDate, date));
  };

  const handleDateClick = (date: Date) => {
    onDateSelect(date);
  };

  return (
    <Card className={`w-full max-w-sm ${className}`}>
      <CardContent className="p-4">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={previousMonth}
            className="p-2"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <h3 className="font-semibold text-lg">
            {format(currentMonth, "MMMM yyyy")}
          </h3>
          
          <Button
            variant="outline"
            size="sm"
            onClick={nextMonth}
            className="p-2"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-500 p-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1">
          {daysInMonth.map(date => {
            const isSelected = isDateSelected(date);
            const isCurrentMonth = isSameMonth(date, currentMonth);
            
            return (
              <Button
                key={date.toISOString()}
                variant="ghost"
                size="sm"
                onClick={() => handleDateClick(date)}
                className={`
                  p-2 h-10 w-10 text-sm
                  ${!isCurrentMonth ? 'text-gray-300' : ''}
                  ${isSelected 
                    ? `${highlightColor} text-white hover:${highlightColor.replace('bg-', 'bg-').replace('500', '600')}` 
                    : 'hover:bg-gray-100'
                  }
                `}
                data-testid={`calendar-date-${format(date, 'yyyy-MM-dd')}`}
              >
                {format(date, 'd')}
              </Button>
            );
          })}
        </div>

        {/* Selected Dates Summary */}
        {selectedDates.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="text-sm text-gray-600 mb-2">
              Selected collection dates ({selectedDates.length}):
            </div>
            <div className="flex flex-wrap gap-1">
              {selectedDates.slice(0, 3).map((date, index) => (
                <span
                  key={index}
                  className="text-xs bg-gray-100 px-2 py-1 rounded"
                >
                  {format(date, 'MMM d')}
                </span>
              ))}
              {selectedDates.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{selectedDates.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}