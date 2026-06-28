import Header from "./components/Header";
import MainContent from "./components/MainContent";
import Footer from "./components/Footer";
import ThemeProvider from "./context/ThemeProvider";

export default function App() {
  return (
    <ThemeProvider>
      <Header />
      <MainContent />
      <Footer />
    </ThemeProvider>
  );
}