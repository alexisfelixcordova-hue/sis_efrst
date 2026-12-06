const ESTILOS = `
@keyframes pc-enter{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
@keyframes pc-sweep{from{transform:translateX(-120%)}to{transform:translateX(320%)}}
@keyframes pc-runner-jump{0%,7%,28%,40%,60%,72%,93%,100%{transform:translateX(-50%) translateY(0) rotateZ(0) scale(1)}12%,24%{transform:translateX(-50%) translateY(-32px) rotateZ(-6deg) scale(1.07)}18%{transform:translateX(-50%) translateY(-43px) rotateZ(3deg) scale(1.1)}45%,57%{transform:translateX(-50%) translateY(-32px) rotateZ(6deg) scale(1.07)}51%{transform:translateX(-50%) translateY(-43px) rotateZ(-3deg) scale(1.1)}77%,89%{transform:translateX(-50%) translateY(-32px) rotateZ(-6deg) scale(1.07)}83%{transform:translateX(-50%) translateY(-43px) rotateZ(3deg) scale(1.1)}}
@keyframes pc-obstacle-run{0%{opacity:0;transform:translate3d(125px,0,0) rotate(0) scale(.7)}15%{opacity:1}50%{opacity:1;transform:translate3d(0,0,35px) rotate(135deg) scale(1.1)}100%{opacity:0;transform:translate3d(-135px,0,0) rotate(285deg) scale(.65)}}
@keyframes pc-shadow-pulse{0%,100%{opacity:.35;transform:translateX(-50%) scaleX(1)}18%,30%,52%,63%,85%,96%{opacity:.14;transform:translateX(-50%) scaleX(.55)}}
@keyframes pc-track-move{to{background-position-x:-30px}}
@keyframes pc-glow-pulse{0%,100%{opacity:.45;transform:scale(.92)}50%{opacity:.8;transform:scale(1.08)}}
.pc-card{animation:pc-enter .35s cubic-bezier(.2,.8,.2,1) both}
.pc-game-stage{position:relative;width:min(100%,17rem);height:8rem;margin-inline:auto;overflow:hidden;perspective:800px}
.pc-game-glow{position:absolute;inset:0;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,rgba(37,99,235,.2),rgba(220,38,38,.08) 40%,transparent 72%);animation:pc-glow-pulse 2.4s ease-in-out infinite}
.pc-track{position:absolute;right:3%;bottom:18px;left:3%;height:3px;border-radius:999px;background:linear-gradient(90deg,#1e3a8a 0%,#2563eb 55%,#dc2626 100%);box-shadow:0 0 12px rgba(37,99,235,.4)}
.pc-track-marks{position:absolute;right:3%;bottom:18px;left:3%;height:3px;border-radius:999px;background:repeating-linear-gradient(90deg,transparent 0 14px,rgba(255,255,255,.88) 14px 18px,transparent 18px 30px);animation:pc-track-move .48s linear infinite}
.pc-runner-shadow{position:absolute;bottom:11px;left:50%;width:4rem;height:.65rem;border-radius:50%;background:radial-gradient(ellipse,rgba(15,23,42,.32),transparent 72%);filter:blur(3px);transform:translateX(-50%);animation:pc-shadow-pulse 3.6s linear infinite}
.pc-player{position:absolute;bottom:16px;left:50%;z-index:3;display:grid;width:4.25rem;height:4.25rem;place-items:center;transform:translateX(-50%);transform-style:preserve-3d;animation:pc-runner-jump 3.6s cubic-bezier(.42,0,.58,1) infinite}
.pc-player-badge{display:grid;width:3.8rem;height:3.8rem;place-items:center;border:1px solid rgba(255,255,255,.9);border-radius:50%;background:rgba(255,255,255,.82);box-shadow:0 10px 24px rgba(15,23,42,.17),0 0 24px rgba(37,99,235,.3);backdrop-filter:blur(6px)}
.pc-player-badge img{width:3.1rem;height:3.1rem;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(30,58,138,.25))}
.pc-obstacle{position:absolute;bottom:18px;left:50%;z-index:2;width:18px;height:25px;border-radius:4px;opacity:0;animation:pc-obstacle-run 3.6s linear infinite}
.pc-obstacle-blue{background:linear-gradient(145deg,#60a5fa,#1e3a8a);box-shadow:0 0 12px rgba(37,99,235,.5);clip-path:polygon(25% 0,75% 0,100% 100%,0 100%)}
.pc-obstacle-red{width:17px;height:21px;background:linear-gradient(145deg,#f87171,#b91c1c);box-shadow:0 0 12px rgba(220,38,38,.45);clip-path:polygon(50% 0,100% 100%,0 100%);animation-delay:-1.2s}
.pc-obstacle-orb{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#dc2626 40%,#7f1d1d);box-shadow:0 0 12px rgba(220,38,38,.45);animation-delay:-2.4s}
.pc-sweep{animation:pc-sweep 1.5s cubic-bezier(.4,0,.2,1) infinite}
@media (prefers-reduced-motion:reduce){
  .pc-card,.pc-runner-shadow,.pc-track-marks,.pc-game-glow,.pc-sweep{animation:none!important}
  .pc-player{animation:none!important;transform:translateX(-50%)}
  .pc-obstacle{display:none}
}
`;

export default function PantallaCarga({ logo, mensaje = "Cargando" }) {
  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-slate-950/10 p-5 backdrop-blur-[1px]"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={mensaje}
    >
      <style>{ESTILOS}</style>
      <div className="pc-card w-full max-w-xs rounded-3xl border border-white/35 bg-white/15 px-6 py-5 shadow-[0_18px_50px_-25px_rgba(15,23,42,0.22)] backdrop-blur-sm">
        <div className="pc-game-stage" aria-hidden="true">
          <span className="pc-game-glow" />
          <span className="pc-track" />
          <span className="pc-track-marks" />
          <span className="pc-runner-shadow" />
          <span className="pc-obstacle pc-obstacle-blue" />
          <span className="pc-obstacle pc-obstacle-red" />
          <span className="pc-obstacle pc-obstacle-orb" />
          <span className="pc-player">
            <span className="pc-player-badge">
              {logo ? (
                <img src={logo} alt="" />
              ) : (
                <span className="text-xs font-extrabold tracking-tight text-blue-900">EFSRT</span>
              )}
            </span>
          </span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/50">
          <span className="pc-sweep block h-full w-1/3 rounded-full bg-gradient-to-r from-blue-900 via-blue-700 to-red-600" />
        </div>
      </div>
    </div>
  );
}
