import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/i18n";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from "date-fns";

const binColorClasses = {
  blue: 'bg-blue-500',
  brown: 'bg-amber-700', 
  green: 'bg-green-500',
  black: 'bg-gray-700',
  yellow: 'bg-yellow-500',
  pink: 'bg-pink-500',
  orange: 'bg-orange-500',
  purple: 'bg-purple-500'
};

interface CalendarEvent {
  date: Date;
  binColor: keyof typeof binColorClasses;
  binName: string;
}

interface CalendarViewProps {
  bins?: any[];
  events?: CalendarEvent[];
}

export function CalendarView({ bins = [], events = [] }: CalendarViewProps) {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start week on Monday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  // Generate events from bins and their schedules
  const generateEventsFromBins = () => {
    const generatedEvents: CalendarEvent[] = [];
    
    bins.forEach(bin => {
      if (bin.schedules && bin.schedules.length > 0) {
        bin.schedules.forEach((schedule: any) => {
          if (schedule.nextCollectionDate) {
            const collectionDate = new Date(schedule.nextCollectionDate);
            
            // Add the next collection date
            generatedEvents.push({
              date: collectionDate,
              binColor: bin.color as keyof typeof binColorClasses,
              binName: bin.name
            });
            
            // Generate recurring events based on frequency
            const frequency = schedule.frequency || 'weekly';
            let intervalDays = 7; // default weekly
            
            if (frequency === 'fortnightly' || frequency === 'bi-weekly') {
              intervalDays = 14;
            } else if (frequency === 'monthly') {
              intervalDays = 30;
            }
            
            // Generate next 12 occurrences
            for (let i = 1; i <= 12; i++) {
              const nextDate = new Date(collectionDate);
              nextDate.setDate(collectionDate.getDate() + (intervalDays * i));
              
              generatedEvents.push({
                date: nextDate,
                binColor: bin.color as keyof typeof binColorClasses,
                binName: bin.name
              });
            }
          }
        });
      }
    });
    
    return generatedEvents;
  };

  const allEvents = [...events, ...generateEventsFromBins()];

  const getEventsForDate = (date: Date) => {
    return allEvents.filter(event => 
      format(event.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardHeader className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">{t('calendar.collectionCalendar')}</h2>
            <p className="text-gray-600">{t('calendar.manageSchedule')}</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-gray-100 rounded-lg p-1 flex">
              <Button
                variant={view === 'month' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('month')}
                className={view === 'month' ? 'bg-blue-500 text-white' : ''}
                data-testid="button-month-view"
              >
                {t('calendar.month')}
              </Button>
              <Button
                variant={view === 'week' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('week')}
                className={view === 'week' ? 'bg-blue-500 text-white' : ''}
                data-testid="button-week-view"
              >
                {t('calendar.week')}
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={prevMonth}
                data-testid="button-prev-month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-semibold text-gray-800 min-w-32 text-center" data-testid="text-current-month">
                {format(currentDate, 'MMMM yyyy')}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={nextMonth}
                data-testid="button-next-month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-2">
          {days.map((day, index) => {
            const dayEvents = getEventsForDate(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isCurrentDay = isToday(day);
            
            return (
              <div
                key={index}
                className={`h-16 p-2 text-sm rounded-lg cursor-pointer transition-colors ${
                  isCurrentDay 
                    ? 'bg-blue-50 border-2 border-blue-500' 
                    : 'hover:bg-gray-50'
                } ${
                  !isCurrentMonth ? 'text-gray-400' : ''
                }`}
                data-testid={`calendar-day-${format(day, 'yyyy-MM-dd')}`}
              >
                <div className={`font-medium ${isCurrentDay ? 'text-blue-600' : ''}`}>
                  {format(day, 'd')}
                </div>
                <div className="mt-1 flex space-x-1 flex-wrap">
                  {dayEvents.slice(0, 3).map((event, eventIndex) => (
                    <div
                      key={eventIndex}
                      className={`w-3 h-3 rounded-full ${binColorClasses[event.binColor]}`}
                      title={event.binName}
                      data-testid={`calendar-event-${eventIndex}`}
                    ></div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-gray-500">+{dayEvents.length - 3}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
