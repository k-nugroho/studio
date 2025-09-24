
'use client';

import { useState, useEffect } from 'react';
import { format as formatDate, formatRelative, isToday, type FormatOptions } from 'date-fns';

interface FormattedDateProps {
  dateString?: string | { toDate: () => Date };
  format?: string;
  options?: FormatOptions;
  placeholder?: string;
}

export default function FormattedDate({ 
    dateString, 
    format = 'MMM d', 
    options, 
    placeholder = '...' 
}: FormattedDateProps) {
  const [formattedDate, setFormattedDate] = useState(placeholder);

  useEffect(() => {
    // This ensures the date is only formatted on the client, avoiding hydration mismatch.
    if (dateString) {
      try {
        const date = typeof dateString === 'object' && 'toDate' in dateString 
          ? dateString.toDate() 
          : new Date(dateString);

        if (isToday(date)) {
            // formatRelative returns "today at 3:00 PM", so we customize it.
            const relative = formatRelative(date, new Date());
            // Simplistic replacement, could be more robust with regex
            setFormattedDate(relative.replace('today at ', ''));
        } else {
            setFormattedDate(formatDate(date, format, options));
        }

      } catch (error) {
        console.error("Invalid date string provided to FormattedDate:", dateString);
        setFormattedDate("Invalid Date");
      }
    }
  }, [dateString, format, options]);

  return <>{formattedDate}</>;
}
