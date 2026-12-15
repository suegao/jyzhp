export default function ShutterAside() {
  return (
    <aside className="relative flex flex-col justify-between overflow-hidden border-b border-line bg-wood-deep p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_50%_0%,rgba(245,158,11,0.26),transparent_72%)]" />
      <div className="relative z-10 flex items-start gap-4">
        <div className="rounded-sm border border-lamp/40 bg-wood/90 px-2.5 py-4 shadow-xl">
          <span className="writing-vertical font-serif text-base tracking-widest text-washi">浪矢杂货店</span>
        </div>
        <div className="pt-1 text-[11px] leading-6 text-muted">
          <p className="mb-1 tracking-[0.2em] text-lamp-glow">烦恼咨询处</p>
          <p>请将信纸折好，投入下方铁门信口。</p>
          <p className="mt-1 text-faint">真人回信或 6–7 小时后的自动回信</p>
        </div>
      </div>
      <div className="relative z-10 my-10 flex flex-col items-center">
        <div className="w-60 rounded-lg border border-line bg-wood/70 p-2.5 shadow-2xl">
          <div className="mb-1 text-center text-[10px] tracking-[0.4em] text-faint">投 信 口</div>
          <div className="h-4 w-full rounded-sm border border-black/40 bg-[#080b12] shadow-inner" />
        </div>
        <div className="mt-4 h-14 w-40 rounded-sm border border-wood/40 bg-kraft shadow-lg" aria-hidden>
          <div className="mx-auto mt-3 h-2 w-2 rounded-full bg-seal" />
        </div>
      </div>
      <p className="relative z-10 text-[11px] tracking-[0.2em] text-faint">夜色很深，灯一直亮着</p>
    </aside>
  );
}
