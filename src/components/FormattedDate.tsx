
'use client';

import { useState, useEffect } from 'react';
import { format as formatDate, formatDistanceToNowStrict, isToday, type FormatOptions, differenceInHours } from 'date-fns';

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

        if (differenceInHours(new Date(), date) < 24) {
            setFormattedDate(formatDistanceToNowStrict(date, { addSuffix: false })
                .replace(/ minutes| minute/, 'm')
                .replace(/ hours| hour/, 'h')
                .replace(/ seconds| second/, 's')
            );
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
