export interface EmailBranding {
  companyName: string;
  supportEmail: string;
  companyEmail: string;
}

export function buildSignupEmailTemplate(branding: EmailBranding) {
  return {
    subject: `Bem-vindo ao ${branding.companyName}`,
    text: `Olá! Sua conta foi criada em ${branding.companyName}. Se precisar de ajuda, fale com ${branding.supportEmail}.`,
    html: `<!DOCTYPE html><html><body><div style="font-family: Inter, sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #f8fafc; color: #0f172a;"><h1>Bem-vindo ao ${branding.companyName}</h1><p>Seu novo painel está pronto para usar.</p><p>Se precisar de ajuda, escreva para <a href=\"mailto:${branding.supportEmail}\">${branding.supportEmail}</a>.</p><small>Enviado por ${branding.companyName}</small></div></body></html>`,
  };
}

export function buildPasswordResetEmailTemplate(branding: EmailBranding) {
  return {
    subject: `Redefinição de senha ${branding.companyName}`,
    text: `Clique no link enviado para redefinir sua senha. Caso tenha dúvidas, fale com ${branding.supportEmail}.`,
    html: `<!DOCTYPE html><html><body><div style="font-family: Inter, sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #f8fafc; color: #0f172a;"><h1>Redefinição de senha</h1><p>Recebemos uma solicitação para redefinir a senha da sua conta ${branding.companyName}.</p><p>Se não foi você, ignore esta mensagem.</p><p>Suporte: <a href=\"mailto:${branding.supportEmail}\">${branding.supportEmail}</a>.</p></div></body></html>`,
  };
}
