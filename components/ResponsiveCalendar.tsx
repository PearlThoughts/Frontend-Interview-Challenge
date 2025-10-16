'use client';

import React from 'react';
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar';
import { format } from 'date-fns/format';
import { parse } from 'date-fns/parse';
import { startOfWeek } from 'date-fns/startOfWeek';
import { getDay } from 'date-fns/getDay';
import { enUS } from 'date-fns/locale/en-US';
import type { PopulatedAppointment } from '@/types';
import { APPOINTMENT_TYPE_CONFIG } from '@/types';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

interface Props {
  appointments: PopulatedAppointment[];
  selectedDate: Date;
  onSelectDate?: (date: Date) => void;
}

export function ResponsiveCalendar({ appointments, selectedDate, onSelectDate }: Props) {
  const events = appointments.map((apt) => ({
    id: apt.id,
    title: `${apt.patient.name} — ${apt.type} (${new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(apt.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
    start: new Date(apt.startTime),
    end: new Date(apt.endTime),
    allDay: false,
    type: apt.type,
  }));

  function eventStyleGetter(event: any) {
    const type = event.type as keyof typeof APPOINTMENT_TYPE_CONFIG;
    const color = APPOINTMENT_TYPE_CONFIG[type]?.color || '#6b7280';
    return { style: { backgroundColor: color, color: '#fff', borderRadius: 6, padding: '2px 4px' } };
  }

  const EventComponent = ({ event }: any) => (
    <div className="text-xs">
      <div className="font-semibold">{event.title}</div>
    </div>
  );

  return (
    <div className="responsive-calendar">
      <Calendar
        localizer={localizer}
        events={events}
  defaultView={'week'}
        views={["month", "week", "day", "agenda"]}
        style={{ height: 600 }}
        onNavigate={(d: Date) => onSelectDate && onSelectDate(d)}
        onSelectEvent={(event: any) => onSelectDate && onSelectDate(event.start)}
        date={selectedDate}
        eventPropGetter={eventStyleGetter}
        components={{ event: EventComponent }}
      />
    </div>
  );
}
