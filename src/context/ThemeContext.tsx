import { createContext } from "react";

export interface ThemeContextType {
  color: string;
  setColor: React.Dispatch<React.SetStateAction<string>>;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);
