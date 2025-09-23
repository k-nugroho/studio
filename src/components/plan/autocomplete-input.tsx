
'use client';

import React, { useEffect, useRef } from "react";
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AutocompleteInputProps {
  defaultValue: string;
  onSelect: (address: string) => void;
  className?: string;
}

const AutocompleteInput = ({
  defaultValue,
  onSelect,
  className
}: AutocompleteInputProps) => {
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    defaultValue,
    debounce: 300,
  });

  const ref = useRef<HTMLDivElement>(null);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const handleSelect =
    ({ description }: { description: string }) =>
    () => {
      setValue(description, false);
      clearSuggestions();
      onSelect(description);
    };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        clearSuggestions();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [clearSuggestions]);


  return (
    <div ref={ref} className={cn("relative w-full", className)}>
      <Input
        value={value}
        onChange={handleInput}
        disabled={!ready}
        placeholder="Enter a location"
      />
      {status === "OK" && (
        <div className="absolute z-10 w-full mt-1 bg-background border border-border rounded-md shadow-lg">
          {data.map((suggestion) => {
            const {
              place_id,
              structured_formatting: { main_text, secondary_text },
            } = suggestion;

            return (
              <div
                key={place_id}
                onClick={handleSelect(suggestion)}
                className="p-2 cursor-pointer hover:bg-accent"
              >
                <strong>{main_text}</strong> <small>{secondary_text}</small>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AutocompleteInput;
