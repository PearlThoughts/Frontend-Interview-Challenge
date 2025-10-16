'use client';

import React from 'react';
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar';
import { format } from 'date-fns/format';
import { parse } from 'date-fns/parse';
import { startOfWeek } from 'date-fns/startOfWeek';
import { getDay } from 'date-fns/getDay';
import { enUS } from 'date-fns/locale/en-US';
import type { Appointment } from '@/types';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

interface Props {
  appointments: Appointment[];
  selectedDate: Date;
  onSelectDate?: (date: Date) => void;
}

export function ResponsiveCalendar({ appointments, selectedDate, onSelectDate }: Props) {
  const events = appointments.map((apt) => ({
    id: apt.id,
    title: apt.id,
    start: new Date(apt.startTime),
    end: new Date(apt.endTime),
    allDay: false,
  }));

  return (
    <div className="responsive-calendar">
      <Calendar
        localizer={localizer}
        events={events}
        defaultView={View.WORK_WEEK}
        views={["month", "week", "day", "agenda"]}
        style={{ height: 600 }}
        onNavigate={(d: Date) => onSelectDate && onSelectDate(d)}
        date={selectedDate}
      />
    </div>
  );
}
