import { Archivo, Space_Grotesk } from 'next/font/google';
// Wide, heavy capitals for headlines, and Space Grotesk for everything else on
// the home page. Neither has Urdu letters, so Urdu falls through to Nastaliq.
export const wide = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--f-wide' });
export const text = Space_Grotesk({ subsets: ['latin'], variable: '--f-text' });
