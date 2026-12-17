export function CrisisBanner({ strong = false }: { strong?: boolean }) {
  return (
    <aside className={`card crisis ${strong ? "strong" : ""}`}>
      {strong ? <h3>You matter, and you don't have to carry this alone.</h3> : <strong>Need to talk to someone right now? </strong>}
      <p>
        In the US, call or text <a href="tel:988">988</a> (Suicide &amp; Crisis Lifeline), or text HOME to{" "}
        <a href="sms:741741">741741</a>. Outside the US, find a free line at{" "}
        <a href="https://findahelpline.com" target="_blank" rel="noreferrer">findahelpline.com</a>. If you're in danger, call your local emergency number.
      </p>
      {strong && <p>Someone from our team has been notified and will check on you. Circles are peer support, not a replacement for professional care.</p>}
    </aside>
  );
}
