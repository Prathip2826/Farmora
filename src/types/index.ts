// Reconstructed shared types (original file was not recoverable).
// Kept intentionally loose so every page compiles.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Loose = { [key: string]: any };

export interface ChatMessage extends Loose {
  id: string;
  role: "user" | "assistant";
  content: string;
  thinking?: boolean;
}
export interface FarmTask extends Loose { id: string; title: string; completed: boolean; }
export interface Notification extends Loose { id: string; title: string; body: string; read: boolean; }
export interface WeatherCurrent extends Loose {}
export interface WeatherDay extends Loose {}
export interface CropCard extends Loose {}
