import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export default function Header() {
  const theme = useContext(ThemeContext);

  if (!theme) return null;

  return (
    <button
      onClick={() => theme.setColor(theme.color === "dark" ? "light" : "dark")}
    >
      {theme.color}
    </button>
  );
}
