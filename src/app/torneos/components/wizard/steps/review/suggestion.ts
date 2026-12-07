/** Sugerencia que devuelve `getFeasibilitySuggestions` cuando el calendario no cabe o sobra holgura. */
export interface Suggestion {
  type: string;
  text: string;
  impact: string;
  action: string;
  value?: number;
}
