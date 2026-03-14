import { GoogleGenAI } from '@google/genai';
import { Client } from '@googlemaps/google-maps-services-js';
import * as isoCountries from 'i18n-iso-countries';

// Default EN mapping
isoCountries.registerLocale(require("i18n-iso-countries/langs/en.json"));

const geminiApiKey = process.env.VITE_GEMINI_API_KEY || ''; 
const mapsApiKey = process.env.VITE_GOOGLE_MAPS_API_KEY || '';

const ai = new GoogleGenAI({ apiKey: geminiApiKey });
const mapsClient = new Client({});

export async function processNewsLocation(text: string) {
  if (!geminiApiKey || !mapsApiKey) {
    console.warn("Keys missing for pipeline");
    return null;
  }

  try {
    const prompt = `
Extract the most prominent geographic location (city, region, or country) mentioned in the following news snippet. 
Return ONLY the name of the location. If none is found, return "Unknown".
News snippet: "${text}"
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    
    const locationName = response.text?.trim();

    if (!locationName || locationName === 'Unknown' || locationName === '') {
      return null;
    }

    const geocodeRaw = await mapsClient.geocode({
      params: {
        address: locationName,
        key: mapsApiKey,
      }
    });

    if (geocodeRaw.data.results.length === 0) {
      return null;
    }

    const bestResult = geocodeRaw.data.results[0];
    const lat = bestResult.geometry.location.lat;
    const lng = bestResult.geometry.location.lng;
    
    let countryName = '';
    let alpha2 = '';

    bestResult.address_components.forEach(comp => {
      if (comp.types.includes('country')) {
        countryName = comp.long_name;
        alpha2 = comp.short_name; // Maps API usually returns alpha-2
      }
    });
    
    if (!alpha2) return null;

    // Convert to alpha-3
    const isoCode = isoCountries.alpha2ToAlpha3(alpha2) || alpha2;

    return {
      lat,
      lng,
      countryName,
      isoCode
    };

  } catch (err) {
    console.error("Pipeline error:", err);
    return null;
  }
}
