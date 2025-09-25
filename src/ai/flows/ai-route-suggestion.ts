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
d