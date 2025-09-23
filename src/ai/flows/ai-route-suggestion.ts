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
    .describe('The estimated fuel consumption for the route in liters.'),
  notableSpots: z
    .string()
    .describe('A list of notable spots along the route such as gas stations or cafes'),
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
  prompt: `You are a route suggestion expert for Indonesian bikers.

  Based on the rider's preferences and bike, suggest an interesting route.

  Rider's request: {{prompt}}

  Rider's Profile:
  {{riderProfile}}

  Bike Details:
  {{bikeDetails}}
  
  Please tailor the route based on all this information. For example, if the bike is a sports bike, suggest routes with more winding roads. If the rider prefers a relaxed pace, suggest scenic and less challenging routes.

  Provide a catchy route name, a detailed routeDescription, a comma-separated list of mapPoints, estimatedDistanceKm, estimatedTimeMin, estimatedFuelConsumption, and a summary of notableSpots.`,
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
