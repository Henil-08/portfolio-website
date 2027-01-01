/** One sentence about what I do, told by the scroll. scene.ts writes it and moves it. */
export default function Story() {
  return (
    <section className="story" id="story">
      <p className="sr">I build what&apos;s missing, fix what&apos;s broken, and ship what works.</p>
      <div className="pin" id="pin" aria-hidden="true">
        <div className="dark" id="dark" />
        <div className="metal-word" id="w1" data-metal="missing" data-deep="" />
        <div className="metal-word" id="w2" data-metal="broken" data-set="4,5,0,4,5,4" />
        <div className="metal-word" id="w3" data-metal="works" data-set="5" />
        <div className="plans" id="plans" />
        <div className="live" id="live" />
      </div>
    </section>
  );
}
