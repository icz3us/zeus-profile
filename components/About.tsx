import { AnimatedHeading, Arrow } from "./Editorial";

export function About() {
  return <section id="about" className="folio-section about-section">
    <div className="about-layout"><AnimatedHeading><span className="about-heading-line">Thoughtful design.</span><span className="about-heading-line"><span className="outline-type">Practical</span> solutions.</span></AnimatedHeading>
    <div className="about-body"><span className="about-name">Hello, I’m Zeus</span><p className="about-lead">A web developer and designer based in the Philippines. I build websites and apps with clear layouts and a distinctive visual style.</p><p>My projects include a scholarship portal and a resort booking website. I focus on making information easy to find and tasks easy to complete.</p>
      <div className="mt-6">
        <p>I’m part of the ByteDev team.</p>
        <a className="text-link" href="https://bytedev.tech" target="_blank" rel="noopener noreferrer" aria-label="Visit ByteDev at bytedev.tech (opens in a new tab)">bytedev.tech <Arrow /></a>
      </div>
    </div></div>
  </section>;
}
