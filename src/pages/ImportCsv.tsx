import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, FileText, ShieldCheck, TriangleWarning } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { downloadProductTemplate, parseProductCsv, ProductImportPreview } from '@/services/csvService';
import { addProduct, getProducts } from '@/lib/store';
import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { useSettings } from '@/context/SettingsContext';

export default function ImportCsv() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { companySettings } = useSettings();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ProductImportPreview[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const validRows = useMemo(() => preview.filter((row) => row.valid), [preview]);
  const invalidRows = useMemo(() => preview.filter((row) => !row.valid), [preview]);

  useEffect(() => {
    if (!file) return;

    setIsLoading(true);
    parseProductCsv(file)
      .then((result) => {
        setPreview(result.rows);
        setErrors(result.errors);
      })
      .catch((error) => setErrors([error.message]))
      .finally(() => setIsLoading(false));
  }, [file]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setErrors([]);
    const nextFile = event.target.files?.[0] ?? null;
    setFile(nextFile);
  };

  const handleImport = () => {
    if (validRows.length === 0) {
      toast({ title: 'Nada para importar', description: 'Selecione um CSV válido com produtos.', variant: 'destructive' });
      return;
    }

    setIsImporting(true);
    const existing = getProducts();
    validRows.forEach((row) => {
      const exists = existing.some((product) => product.name.toLowerCase() === row.name.toLowerCase());
      if (!exists) {
        addProduct({ name: row.name, price: row.price, category: row.category, image: row.image });
      }
    });
    setIsImporting(false);
    toast({ title: 'Importação concluída', description: `${validRows.length} produtos preparados para seu catálogo.`, variant: 'success' });
    setFile(null);
    setPreview([]);
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-6xl mx-auto">
      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-black/5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Importação</p>
            <h1 className="text-3xl font-black tracking-tight text-foreground">Importar produtos via CSV</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Adicione itens ao catálogo com modelo pronto e pré-visualização de dados antes da importação.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={downloadProductTemplate} className="gap-2">
              <ArrowDownToLine className="h-4 w-4" /> Modelo CSV
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin')} className="gap-2">
              <FileText className="h-4 w-4" /> Voltar ao admin
            </Button>
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-orange-500/10 text-orange-500">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-black">Carregar CSV</h2>
                <p className="text-sm text-muted-foreground">Arraste ou escolha o arquivo com os produtos.</p>
              </div>
            </div>

            <div className="rounded-3xl border border-dashed border-border/60 bg-muted/50 p-6 text-center">
              <Label className="mb-3 block text-sm uppercase tracking-[0.18em] text-muted-foreground">Arquivo CSV</Label>
              <Input type="file" accept=".csv" onChange={handleFileChange} className="bg-background" />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-3xl border border-border/60 bg-background p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Status de leitura</p>
                  <p className="font-semibold">{file ? file.name : 'Nenhum arquivo escolhido'}</p>
                </div>
                <div className="rounded-full bg-orange-500/10 px-3 py-1 text-xs uppercase text-orange-600">{file ? 'Pronto' : 'Aguardando'}</div>
              </div>

              {errors.length > 0 && (
                <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
                  <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.2em] text-destructive">Erro</div>
                  <ul className="mt-2 list-disc list-inside space-y-1">
                    {errors.map((error, index) => <li key={index}>{error}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-slate-500/10 text-slate-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Validação</p>
              <h2 className="text-xl font-black">Preview antes de confirmar</h2>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              <span>Produtos válidos</span>
              <span className="text-right">Inválidos</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-3xl font-black">
              <span>{validRows.length}</span>
              <span className="text-right text-destructive">{invalidRows.length}</span>
            </div>
            <div className="rounded-3xl border border-border/60 bg-muted/40 p-4">
              <p className="text-sm text-muted-foreground">O sistema detecta nomes, preços e categorias antes de importar. Produtos duplicados não serão criados novamente.</p>
            </div>
          </div>

          <div className="mt-6">
            <Button onClick={handleImport} disabled={isLoading || validRows.length === 0 || isImporting} className="w-full gap-2">
              <FileText className="h-4 w-4" />
              {isImporting ? 'Importando...' : 'Importar produtos válidos'}
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm overflow-hidden">
        <h2 className="mb-4 text-xl font-black">Pré-visualização do arquivo</h2>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-6 w-2/5" />
            <Skeleton className="h-48" />
          </div>
        ) : preview.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-12 text-center text-sm text-muted-foreground">
            <FileText className="mx-auto mb-3 h-8 w-8 text-orange-500" />
            Selecione um CSV para ver como ele será importado.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-[3fr_1fr_1fr] gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground border-b border-border pb-3">
              <span>Nome</span>
              <span>Preço</span>
              <span>Status</span>
            </div>
            <div className="space-y-3">
              {preview.slice(0, 10).map((row, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`grid grid-cols-[3fr_1fr_1fr] gap-3 rounded-3xl border p-4 ${row.valid ? 'border-emerald-200 bg-emerald-50/50' : 'border-destructive-200 bg-destructive-50/50'}`}>
                  <span className="font-semibold truncate">{row.name}</span>
                  <span>R$ {row.price.toFixed(2)}</span>
                  <span className="font-black uppercase text-[10px] tracking-[0.25em]">{row.valid ? 'Válido' : 'Corrigir'}</span>
                </motion.div>
              ))}
            </div>
            {preview.length > 10 && <p className="text-xs text-muted-foreground">Amostra de 10 linhas. O arquivo contém {preview.length} registros.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
