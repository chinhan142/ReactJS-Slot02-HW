import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export default function MainContent() {
  const theme = useContext(ThemeContext);

  if (!theme) return null;

  return (
    <div
      style={{
        background: theme.color === "dark" ? "black" : "white",
      }}
    >
      Main
    </div>
  );
}
