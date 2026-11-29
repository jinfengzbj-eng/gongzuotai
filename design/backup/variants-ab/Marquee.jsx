/** 方案 B：屏与屏之间缓慢滚动的大字横幅（实心字、空心字交替） */
export default function Marquee({ words, reverse = false }) {
  return (
    <div className={'marquee' + (reverse ? ' rev' : '')} aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div className="marquee-group" key={k}>
            {words.map((w, i) => (
              <span key={i} className={i % 2 ? 'mq-o' : 'mq-f'}>{w}<i className="mq-dot">·</i></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
