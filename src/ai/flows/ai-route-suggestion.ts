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
  distance: z
    .number()
    .describe('The desired distance of the route in kilometers.'),
  terrain: z
    .string()
    .describe(
      'The type of terrain for the route (e.g., flat, hilly, mountainous).'
    ),
  difficulty: z
    .string()
    .describe('The difficulty level of the route (e.g., easy, moderate, hard).'),
  time: z.number().describe('The estimated time for the route in minutes.'),
  weather: z
    .string()
    .describe('The weather conditions for the route (e.g., sunny, rainy, windy).'),
});
export type GenerateRouteSuggestionInput = z.infer<typeof GenerateRouteSuggestionInputSchema>;

const GenerateRouteSuggestionOutputSchema = z.object({
  routeDescription: z
    .string()
    .describe('A detailed description of the suggested route.'),
  mapPoints: z
    .string()
    .describe('A list of waypoints to define route to be used in google maps.'),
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

  Based on the rider's preferences, suggest an interesting route.

  Preferences:
  - Distance: {{distance}} km
  - Terrain: {{terrain}}
  - Difficulty: {{difficulty}}
  - Time: {{time}} minutes
  - Weather: {{weather}}

  Provide a detailed routeDescription, list of comma separated mapPoints, estimatedFuelConsumption, and notableSpots.`,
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
