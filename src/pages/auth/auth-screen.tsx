import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Lock, Mail, Phone, Key, ShieldCheck, LifeBuoy } from 'lucide-react';

export function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <motion.div 
        layout
        className="bg-card border border-border w-full max-w-md rounded-3xl p-8 shadow-2xl"
      >
        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-black italic uppercase text-primary">Bem-vindo</h1>
                <p className="text-muted-foreground text-sm">Acesse sua conta para gerenciar seus pedidos</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-10" placeholder="seu@email.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-10" type="password" placeholder="••••••••" />
                  </div>
                </div>
                <button 
                  onClick={() => setMode('forgot')}
                  className="text-xs text-primary hover:underline font-bold italic"
                >
                  Esqueceu a senha?
                </button>
              </div>

              <Button className="w-full font-black italic uppercase h-12 text-lg">Entrar</Button>
              
              <p className="text-center text-sm text-muted-foreground">
                Não tem uma conta?{' '}
                <button onClick={() => setMode('register')} className="text-primary font-bold">Cadastre-se</button>
              </p>
            </motion.div>
          )}

          {mode === 'register' && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-black italic uppercase text-primary">Criar Conta</h1>
              </div>

              <div className="space-y-3">
                <Input placeholder="Nome Completo" />
                <Input placeholder="E-mail" />
                <Input placeholder="WhatsApp / Telefone" />
                <Input type="password" placeholder="Criar Senha" />
              </div>

              <Button className="w-full font-black italic uppercase h-12">Finalizar Cadastro</Button>
              
              <button onClick={() => setMode('login')} className="w-full text-center text-sm text-muted-foreground hover:underline">
                Voltar para o Login
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}