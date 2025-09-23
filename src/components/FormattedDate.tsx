'use client';

import { useState, useEffect } from 'react';
import { format as formatDate, type FormatOptions } from 'date-fns';

interface FormattedDateProps {
  dateString?: string;
  format?: string;
  options?: FormatOptions;
  placeholder?: string;
}

export default function FormattedDate({ 
    dateString, 
    format = 'PPP', 
    options, 
    placeholder = '...' 
}: FormattedDateProps) {
  const [formattedDate, setFormattedDate] = useState(placeholder);

  useEffect(() => {
    // This ensures the date is only formatted on the client, avoiding hydration mismatch.
    if (dateString) {
      try {
        setFormattedDate(formatDate(new Date(dateString), format, options));
      } catch (error) {
        console.error("Invalid date string provided to FormattedDate:", dateString);
        setFormattedDate("Invalid Date");
      }
    }
  }, [dateString, format, options]);

  return <>{formattedDate}</>;
}
