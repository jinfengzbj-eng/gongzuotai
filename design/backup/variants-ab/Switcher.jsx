/** 方案对比用的切换条（选定方案后删掉） */
const OPTS = [
  ['a', 'A 光影'],
  ['b', 'B 杂志'],
  ['c', 'C 暗场'],
  ['0', '纯白'],
];

export default function Switcher({ value, onChange }) {
  return (
    <div className="switcher" role="radiogroup" aria-label="选择首页方案">
      <span className="sw-label">方案</span>
      {OPTS.map(([k, label]) => (
        <button key={k} type="button" role="radio" aria-checked={value === k} className={'sw-btn' + (value === k ? ' on' : '')} onClick={() => onChange(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}
