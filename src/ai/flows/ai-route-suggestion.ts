
'use server';

/**
 * @fileOverview A route suggestion AI agent.
 *
 * - generateRouteSuggestion - A function that handles the route suggestion process.
 * - GenerateRouteSuggestionInput - The input type for the generateRouteSuggestion function.
 * - GenerateRouteSuggestionOutput - The return type for the generateRouteSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRouteSuggestionInputSchema = z.object({
  prompt: z.string().describe("The user's request for a route suggestion."),
  bikeDetails: z
    .string()
    .describe('The details of the bike that will be used for the ride.'),
  riderProfile: z
    .string()
    .describe('The profile of the rider requesting the route.'),
});
export type GenerateRouteSuggestionInput = z.infer<typeof GenerateRouteSuggestionInputSchema>;

const GenerateRouteSuggestionOutputSchema = z.object({
  name: z.string().describe('A catchy and descriptive name for the route.'),
  routeDescription: z
    .string()
    .describe('A detailed description of the suggested route.'),
  mapPoints: z
    .string()
    .describe('A list of waypoints to define route to be used in google maps.'),
  estimatedDistanceKm: z
    .number()
    .describe('The estimated total distance of the route in kilometers.'),
  estimatedTimeMin: z
    .number()
    .describe('The estimated total time for the ride in minutes.'),
  estimatedFuelConsumption: z
    .number()
    .describe('The estimated total fuel consumption for the ride in liters.'),
  notableSpots: z
    .string()
    .describe(
      'A short, comma-separated list of 2-3 notable spots or waypoints along the route.'
    ),
});
export type GenerateRouteSuggestionOutput = z.infer<typeof GenerateRouteSuggestionOutputSchema>;

export async function generateRouteSuggestion(
  input: GenerateRouteSuggestionInput
): Promise<GenerateRouteSuggestionOutput> {
  return generateRouteSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRouteSuggestionPrompt',
  input: {schema: GenerateRouteSuggestionInputSchema},
  output: {schema: GenerateRouteSuggestionOutputSchema},
  prompt: `You are an expert motorcycle route planner in Indonesia. A user wants a route suggestion based on the following query.

  User Request:
  "{{prompt}}"

  Rider's Profile:
  {{riderProfile}}

  Bike Details:
  {{bikeDetails}}

  Based on this information, generate a suitable and exciting motorcycle route. Provide a catchy name, a compelling description, a list of Google Maps waypoints, and estimate the distance, time, and fuel consumption. Be creative and ensure the route matches the rider's profile and bike. The response should be in a structured format. For map points, just provide a comma separated list of locations like "Jakarta, Bogor, Puncak Pass". For notable spots, provide a short comma separated list of 2-3 interesting places like "Warung Kopi Gunung, Curug Cilember".`,
});

const generateRouteSuggestionFlow = ai.defineFlow(
  {
    name: 'generateRouteSuggestionFlow',
    inputSchema: GenerateRouteSuggestionInputSchema,
    outputSchema: GenerateRouteSuggestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
