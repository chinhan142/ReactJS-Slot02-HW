import { useState } from "react";
import { ThemeContext } from "./ThemeContext";

type Props = {
  children: React.ReactNode;
};

export default function ThemeProvider({ children }: Props) {
  const [color, setColor] = useState("dark");

  return (
    <ThemeContext.Provider
      value={{
        color,
        setColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
