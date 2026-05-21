import { Link } from 'react-router-dom';
import { ArrowLeft, XCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center bg-slate-950 text-slate-100 px-4">
      <div className="max-w-2xl rounded-[2rem] border border-white/10 bg-slate-900/90 p-10 text-center shadow-2xl shadow-slate-950/30">
        <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-orange-500/10 text-orange-400 shadow-inner shadow-orange-500/10">
          <XCircle className="h-12 w-12" />
        </div>
        <p className="text-sm uppercase tracking-[0.35em] text-orange-400/80">Pagina nao encontrada</p>
        <h1 className="mt-4 text-6xl font-black tracking-tight text-white">404</h1>
        <p className="mt-4 text-base leading-7 text-slate-300">A rota que voce buscou nao existe ou foi movida. Vamos voltar ao painel e continuar a operacao.</p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-sm font-black uppercase tracking-[0.25em] text-slate-950 shadow-xl transition hover:bg-orange-600">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao dashboard
          </Link>
          <Link to="/" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm uppercase tracking-[0.25em] text-slate-200 transition hover:bg-white/10">
            Ir para home
          </Link>
        </div>
      </div>
    </div>
  );
}
