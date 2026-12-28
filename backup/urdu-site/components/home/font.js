import { Hanken_Grotesk, SUSE } from 'next/font/google';
// SUSE for headlines and names, Hanken Grotesk for reading. Neither has Urdu
// letters, so Urdu falls through to Nastaliq.
export const head = SUSE({ subsets: ['latin'], variable: '--f-head' });
export const text = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-text' });
