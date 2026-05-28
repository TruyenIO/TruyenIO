# TODO_NEXT.md - Próximos passos para o projeto TruyenIO

## ✅ Funcionalidades já implementadas

### API (Backend)
- [x] Autenticação (registro, login, refresh, logout)
- [x] Gerenciamento de histórias (listagem, detalhe, criação)
- [x] Gerenciamento de capítulos (listagem, detalhe)
- [x] Sistema de Xu (carteira, transações, troca)
- [x] Pagamento (VNPay - criação de topup, callback)
- [x] Loja (bordas de avatar, pacotes de Xu)
- [x] Admin (estatísticas, gerenciamento de usuários, moderação, config)
- [x] Comentários (listagem, criação, exclusão)
- [x] Gamificação (check-in diário, conquistas)
- [x] Notificações (listagem, marcação como lida)
- [x] Sistema de indicação (código de indicação, reivindicação)
- [x] Sistema de eventos (listagem, reivindicação de recompensa)
- [x] Sistema de leitura (progresso, histórico, continuação)
- [x] Gerenciamento de usuários (perfil, atualização, senha)
- [x] Recuperação de senha (esqueci minha senha, redefinição)
- [x] Upload de histórias via TXT

### Frontend (Web)
- [x] Página inicial
- [x] Páginas de autenticação (login, registro, esqueci senha, redefinição de senha)
- [x] Página da loja (pacotes de Xu, bordas de avatar)
- [x] Página de ranking
- [x] Painel admin (dashboard, usuários, histórias, relatórios, config)
- [x] Painel de usuário (dashboard, histórico, configurações)
- [x] Página de autor
- [x] Página de detalhe da história
- [x] Página de leitura
- [x] Página de busca
- [x] Componentes UI (botão, input, card, modal, toast, esqueleto, paginação)
- [x] Componentes de história (card, grade, seção do herói)
- [x] Componentes de comentário (seção de comentários)
- [x] Componentes de leitura (configurações, player de áudio, painel de configurações)
- [x] Componentes de loja (cartão de pacote de Xu, modal de pagamento)
- [x] Componentes de upload (zona de upload TXT, preview)
- [x] Componentes de layout (cabeçalho, rodapé, sino de notificação)
- [x] Hooks personalizados (auth, histórias, comentários, pagamento, leitura, busca, upload, usuários, carteira, loja, notificações)
- [x] SEO (sitemap, manifest, robô.txt)
- [x] Dados estruturados (schema.org/Book)

## 🚧 Funcionalidades que precisam de refinamento/integração

### Integração Frontend-Backend
- [ ] Integrar configurações de leitura na página de leitura (aplicar fontes, tamanhos, temas do localStorage)
- [ ] Implementar auto-salvamento de progresso de leitura (salvar a cada 30s ou ao sair da página)
- [ ] Integrar player de áudio na página de leitura (usando Web Speech API)
- [ ] Melhorar a experiência de upload de TXT na página de autor (mostrar preview melhor, validação)
- [ ] Adicionar feedback visual melhor para ações de comentário (curtir, responder)
- [ ] Melhorar exibição de conquistas na interface do usuário
- [ ] Adicionar botão de check-in diário visível no dashboard
- [ ] Exibir informações de indicação no dashboard (código de indicação, total de indicados)
- [ ] Integrar dados de história continuada na página inicial (seção "Continue lendo")
- [ ] Melhorar tratamento de erros e estados de carregamento em todos os componentes

### Melhorias de UI/UX
- [ ] Adicionar transições e animações suaves entre estados
- [ ] Melhorar responsividade em telas muito pequenas (<320px)
- [ ] Adicionar estados vazios mais ilustrativos e amigáveis
- [ ] Melhorar acessibilidade (labels ARIA, navegação por teclado, contraste)
- [ ] Adicionar tooltips/help text em campos complexos
- [ ] Melhorar experiência de mobile (touch targets, gestos)
- [ ] Adicionar confirmações para ações destrutivas (excluir comentário, banir usuário, etc.)

### Funcionalidades Faltantes (do PLAN.md original)
- [ ] Sistema de e-mail (confirmação de registro, redefinição de senha, notificações)
- [ ] Sistema de denúncia de usuários/conteúdo
- [ ] Sistema de promoção de histórias (destaque pago)
- [ ] Sistema de eventos com calendário visual
- [ ] Sistema de doação/receita para autores
- [ ] Sistema de listas de leitura personalizadas
- [ ] Sistema de seguimento de autores/histórias
- [ ] Sistema de avaliação detalhada de histórias (não apenas média)
- [ ] Sistema de tags além de gêneros
- [ ] Sistema de recomendações personalizadas
- [ ] Modo offline/cache inteligente para leitura
- [ ] Estatísticas detalhadas de leitura (tempo médio, horários preferidos, etc.)

### Testes e Qualidade
- [ ] Implementar testes unitários para serviços críticos (autenticação, pagamento, Xu)
- [ ] Implementar testes de integração para fluxos críticos (registro -> login -> leitura -> pagamento)
- [ ] Implementar testes end-to-end para jornadas principais do usuário
- [ ] Adicionar linting e formatação automática (ESLint, Prettier)
- [ ] Adicionar tipos mais rigorosos em toda a codebase
- [ ] Revisar e melhorar tratamento de erros em todos os endpoints
- [ ] Adicionar logging estruturado em serviços críticos
- [ ] Implementar rate limiting em endpoints públicos
- [ ] Adicionar headers de segurança (CSP, HSTS, etc.)

### Performance e Otimizações
- [ ] Implementar cache de consulta para dados frequentemente acessados
- [ ] Adicionar compressão de respostas HTTP
- [ ] Otimizar consultas de banco de dados com índices adicionais
- [ ] Implementar paginação mais eficiente (keyset pagination onde apropriado)
- [ ] Adicionar lazy loading de imagens e componentes pesados
- [ ] Otimizar bundle do frontend (code splitting, divisão de rotas)
- [ ] Implementar pré-busca de dados para rotas frequentemente acessadas
- [ ] Adicionar service worker para funcionalidades PWA avançadas
- [ ] Otimizar tamanho de imagens (compressão, formatos modernos como WebP)

## 📋 Próximos passos sugeridos (prioridade alta)

1. **Integrar configurações de leitura** - Fazer com que as escolhas de fonte, tamanho e tema na página de configurações de leitura sejam realmente aplicadas na página de leitura
2. **Auto-salvamento de progresso** - Implementar salvamento automático do progresso de leitura durante a leitura
3. **Player de áudio funcional** - Integrar o player de áudio Web Speech API na página de leitura
4. **Melhorar experiência de pagamento** - Tornar o fluxo de pagamento mais claro e confiável
5. **Adicionar testes básicos** - Começar com testes unitários para os serviços de autenticação e Xu
6. **Melhorar tratamento de erros** - Padronizar mensagens de erro e estados de vazios em toda a interface
7. **Adicionar indicadores visuais de estado** - Loading skeletons, estados vazios, feedback de sucesso/erro
8. **Refinar experiência mobile** - Garantir que todos os componentes funcionem bem em telas pequenas
9. **Implementar sistema de e-mails básicos** - Pelo menos confirmação de registro e redefinição de senha
10. **Adicionar documentação de código** - Comentários em funções complexas e APIs públicas

## 🔍 Verificações rápidas para fazer

- [ ] Verificar se todos os endpoints da API retornam códigos de status HTTP apropriados
- [ ] Verificar se há vazamentos de memória em componentes com useEffect
- [ ] Verificar se todos os formulários têm validação adequada tanto client quanto server side
- [ ] Verificar se não há dependências circulares ou imports desnecessários
- [ ] Verificar se o código segue o padrão estabelecido (feature-first, 3-layer architecture)
- [ ] Verificar se não há dados sensíveis sendo logados ou expostos indevidamente
- [ ] Verificar se todos os componentes têm tratamento adequado para dados nulos ou vazios
- [ ] Verificar se os tempos de resposta da API estão dentro de limites aceitáveis
- [ ] Verificar se o bundle do frontend não está crescendo descontroladamente
- [ ] Verificar se há tratamento adequado de race conditions em operações críticas

## 🎯 Objetivo de curto prazo (próximas 2 semanas)

Ter uma versão estável onde:
- Usuário pode se registrar, fazer login, ler histórias
- Sistema de Xu funciona (ganhar através de check-in, gastar em capítulos)
- Pagamento via VNPay funciona para compra de Xu
- Interface é responsiva e básica agradável de usar
- Erros são tratados de forma amigável (não mostra stack traces para usuários)
- Funcionalidades principais não quebram ao navegar ou recarregar página

---
*Este checklist foi criado baseado na análise do estado atual do código em 27/05/2026. 
Priorize os itens de acordo com feedback de usuários e metas de negócio específicas do projeto.*