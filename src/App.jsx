import Hero from './hero/Hero.jsx';
import { About, Contact, Experience, Footer, Projects, Skills } from './components/Sections.jsx';
import WhatsAppWidget from './components/WhatsAppWidget.jsx';

export default function App() {
  return (
    <>
      <Hero />
      <main>
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <WhatsAppWidget />
    </>
  );
}
