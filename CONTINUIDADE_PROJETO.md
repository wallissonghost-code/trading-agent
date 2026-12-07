# CONTINUIDADE DO PROJETO — TRADING AGENT V2

> **Leia este arquivo primeiro ao abrir uma conversa nova.**
> Última consolidação: 2026-12-06, 04h32 BRT (America/Sao_Paulo). Histórico original preservado; consulte o checkpoint mais recente ao fim.
> Repositório: https://github.com/wallissonghost-code/trading-agent
> Branch de trabalho: `trading-agent-v2`
> Escopo: informações de conversas disponíveis e trechos do GitHub inspecionados. Este registro NÃO é uma transcrição completa de todos os chats, nem certifica funcionamento em produção.

## 1. Objetivo do projeto

Desenvolver o **Trading Agent V2**, plataforma de trading de criptomoedas com robôs de análise de mercado, painel premium acessível pelo celular, monitoramento de operações, histórico, pesquisa de estratégias e aprendizagem/avaliação baseada em dados observados. Priorizar segurança, observabilidade e comportamento verificável em ambiente simulado (*paper trading*/Binance Testnet).

O usuário pediu que o projeto funcione em hospedagem acessível economicamente, preferencialmente com visualização pelo celular. Foram discutidos Render e outras opções. **Não deduzir estado atual, URL nem disponibilidade do deploy sem consultar configurações e testes.**

## 2. Robôs, mercado e interface

- **ALPHA — BTC/USDT**
- **NOVA — ETH/USDT**
- **ORION — SOL/USDT**
- Experiência visual solicitada: sala de comando premium com robôs em estações de trabalho/PC; valores de lucro ou perda e estado acima/próximo a cada robô; leitura clara e responsiva para celular.
- Solicitação posterior: reduzir comprimento da página e distribuir conteúdo em **abas**.
- Distinguir cuidadosamente PnL simulado, PnL realizado e dados reais de mercado; nunca mostrar saldo simulado como dinheiro disponível.
- Em conversas anteriores, houve preocupação específica: **“Por que o agente 2 não está operando?”**. Verificar o motivo com diagnóstico observável, e não assumir erro nem forçar entrada.

## 3. Estrutura e funcionalidades discutidas

### Solicitações/decisões de produto extraídas das conversas
- Três agentes acompanhando mercados distintos.
- Operações e aprendizagem com base em resultados observados, sem promessa de lucro.
- Indicadores e critérios de entrada; histórico das decisões; análise de desempenho e de cenários.
- Estratégias de referência e estudos comparativos; incorporar métodos de traders com validação rigorosa, não copiar dicas como garantia.
- Painel de monitoramento, operações, pesquisa/estratégias, saúde dos serviços, alertas e avaliação dos sinais.
- Dashboard premium em abas, adaptado a telas pequenas.
- Rodar e observar os agentes por uma noite foi uma intenção mencionada; **não afirmar que o monitoramento ocorreu sem registros**.
- Foi levantada a suspensão/hibernação de serviço Render; qualquer solução deve respeitar limites do plano, custos e regras da hospedagem. Não criar mecanismos para burlar restrições.

### Evidências do código inspecionado (não auditoria completa)
- `trading-v2/index.html` contém o Command Center, estilos responsivos e código de navegação por abas, além de chamadas de atualização de mercado, paper trading, decisões, desempenho e saúde.
- O commit `e74bfb753665d33da43f9d8de943fb1c5ec6e435` adicionou no frontend mensagens diagnósticas para: ausência de observações, coleta atrasada, avaliação faltante, candle de resultado expirado, espera do candle seguinte, ausência de sinal elegível e estudo ainda não validado.
- O commit `94935eb66a56ac38c4efae960cf6662567e2747b` atualizou `trading-v2/prospective-screens.js` para diferenciar ausência de sinais, coleta parada e resultados incompletos.
- O commit `9edbd2d99357a4c052998ce56d877b45087a0c37` atualizou testes em `trading-v2/prospective-screens.test.js`.
- O commit `39735222e5ccdd8458311f01ee0b5cec6674405e` criou `trading-v2/DIAGNOSTICOS_CRITERIOS.md` com estados-alvo e testes a implementar.
- A captura enviada pelo usuário afirma **“LIVE — 127 testes aprovados”**; isso é um relato visual de uma execução anterior, **não um resultado reproduzido nesta consolidação**.

## 4. Estado conhecido vs. pendências

### Confirmado por consulta ao GitHub
- Repositório existente com branch padrão `trading-agent-v2`.
- Arquivo principal de frontend inspecionado em `trading-v2/index.html`.
- Commits e documentação de diagnóstico acima existem.
- Este arquivo é o registro de continuidade, não uma alteração de estratégia ou execução real.

### Pendente de auditoria técnica
1. Inventariar arquivos, serviços, APIs, workflows e testes no repositório, sem presumir estrutura não examinada.
2. Executar a suíte de testes localmente ou via CI e registrar contagem exata, falhas e commit.
3. Verificar deploy (Render), URLs reais, logs, banco de dados, coleta e intervalos de atualização.
4. Validar por que NOVA/agente 2 não abre operações: sinais elegíveis, saúde de coleta, parâmetros, condições de risco, persistência e horários de candles.
5. Confrontar estado exibido na interface com dados retornados pela API, evitando mensagens enganosas e indicadores fictícios.
6. Validar responsividade em celular, acessibilidade de abas e navegação.
7. Auditar limites de risco, ordens simuladas, estratégias, desempenho e segurança de segredos.
8. Revisar pedidos não concluídos das conversas e anexos que estiverem realmente acessíveis; se não estiverem, não alegar revisão integral.

## 5. Próxima tarefa concreta

**Implementar e testar diagnóstico padronizado por agente, com fonte verificável**:
- Separar `OPERANDO` (paper), `AGUARDANDO_SINAL`, `AGUARDANDO_CANDLE`, `COLETA_ATRASADA`, `AVALIACAO_PENDENTE`, `ERRO`, `SEM_DADOS`, `PAUSADO`.
- API/serviço deve expor estado derivado de eventos reais, horário da última coleta, último sinal, razão da decisão, horário da atualização e eventuais falhas.
- Cartões ALPHA/NOVA/ORION devem explicar o estado em português, com identificação de dados desatualizados.
- Criar/regredir testes para cada estado; preservar dados e funcionalidades existentes.
- Ler `trading-v2/DIAGNOSTICOS_CRITERIOS.md` antes de implementar.
- Não alterar operação real nem liberar aumento automático de risco.

**Importante:** o documento de critérios descreve estados propostos. A existência desse documento NÃO significa que todos foram implementados ou testados.

## 6. Protocolo obrigatório para próximos chats e atualizações

1. Abrir este arquivo no GitHub e conferir branch e HEAD recentes; evitar trabalhar sobre uma revisão antiga.
2. Inspecionar os arquivos afetados e testes relevantes **antes** de editar.
3. Registrar de forma separada:
   - **Solicitado:** requisito do usuário.
   - **Implementado:** arquivo/commit verificável.
   - **Testado:** comando, ambiente e resultado verificável.
   - **Publicado:** URL/serviço e verificação do deploy.
   - **Pendente/Bloqueado:** motivo e próximo passo.
4. Não apagar funcionalidades existentes, não inventar dados, não sobrescrever trabalho paralelo sem verificar.
5. Nunca publicar segredos, tokens ou chaves no GitHub. Manter paper/testnet por padrão.
6. Após **cada etapa importante**, atualizar este arquivo com data, resumo, commits, testes e próxima ação. Atualização deve ser explícita: o chat não sincroniza automaticamente todas as falas para o GitHub.
7. Registrar decisões relevantes que poderiam se perder entre conversas. Se o histórico do chat não estiver acessível, usar esta fonte e o GitHub e solicitar somente informação indispensável.

## 7. Histórico consolidado de decisões

- **2026-11-15:** definição da evolução do agente V1 (Binance Testnet, candles, EMA 9/21, RSI, ATR, risco limitado no conceito inicial) para V2 com painel, histórico, estudo e automação. Essas propriedades do V1 são contexto da proposta, não confirmação da configuração corrente da V2.
- **2026-11-15 a 2026-11-23:** pedidos de painel premium, robôs em sala de comando, acesso mobile, separação por abas, melhorias de usabilidade, estudo de traders, diagnóstico dos agentes e continuidade das operações simuladas.
- **2026-11-24:** commits recentes introduziram mensagens de diagnóstico de estudos prospectivos e testes correspondentes; criado documento de critérios de diagnóstico.
- **2026-11-24:** arquivo de continuidade criado para reduzir perda de contexto em chats limitados.

## 8. Mensagem pronta para iniciar novo chat

> Continue o Trading Agent V2 no repositório `wallissonghost-code/trading-agent`, branch `trading-agent-v2`. **Leia primeiro `CONTINUIDADE_PROJETO.md` e `trading-v2/DIAGNOSTICOS_CRITERIOS.md`**, confira os commits mais recentes, compare o estado do código com as pendências e execute a próxima tarefa concreta. Antes de editar, inspecione os arquivos afetados; preserve funcionalidades e dados. Após cada etapa, registre o que foi implementado, testado, publicado e o que falta, atualizando o arquivo de continuidade. Ambiente simulado por padrão.

## 9. Links
- Repositório: https://github.com/wallissonghost-code/trading-agent
- Arquivo de critérios: https://github.com/wallissonghost-code/trading-agent/blob/trading-agent-v2/trading-v2/DIAGNOSTICOS_CRITERIOS.md
- Frontend: https://github.com/wallissonghost-code/trading-agent/blob/trading-agent-v2/trading-v2/index.html

## 10. Execução de 2026-11-24 — Diagnóstico do motor paper

**Solicitado:** continuar desenvolvimento pelos diagnósticos dos robôs.

**Implementado no GitHub:**
- `trading-v2/agent-diagnostics.js` — estados derivados do snapshot persistido do paper runner, por símbolo, com horário do último candle, última decisão, motivo, PnL simulado e sinalização de falhas. Commit `97627135`.
- `trading-v2/agent-diagnostics.test.js` — oito testes automatizados para estado sem sinal, operação paper, coleta atrasada, falhas, ausência de dados, pausa, PnL ausente e identificação dos três agentes. Commit `7608b88c`.
- `trading-v2/server.js` — novo endpoint read-only `GET /api/agent-diagnostics` derivado do paper runner. Commit `b0f8301c`.
- `trading-v2/index.html` — cartões dos três robôs agora consultam diagnósticos da API em vez de inferir estado apenas pela presença de posições. Commit `cce90e0a`.

**Testado:** os testes foram escritos, porém **não executados nesta sessão**. O ambiente de trabalho não alcançou o GitHub por acesso de rede do container. Não há confirmação de CI ou deploy para esses commits.

**Publicado:** commits enviados ao GitHub na branch `trading-agent-v2`; publicação da aplicação ainda **não verificada**.

**Próximos passos prioritários:** (1) executar `cd trading-v2 && npm test` e corrigir eventuais falhas; (2) testar `GET /api/agent-diagnostics` em deploy real e validar os três robôs em mobile; (3) revisar prioridades dos estados, especialmente casos de feed parado, banco indisponível e diferenças entre status do estudo prospectivo e paper runner; (4) auditar deploy, rotina Render e persistência; (5) confirmar que NOVA apresenta o motivo verificável para não abrir operações.

**Limite importante:** as categorias `AGUARDANDO_CANDLE` e `AVALIACAO_PENDENTE` são próprias do estudo prospectivo; o novo endpoint atual distingue estados comprováveis do **motor paper** e não os inventa a partir de ausência de operações.

### Continuação da validação em 2026-11-24
- Conferência do status GitHub do commit `e38587d`: verificação de integração Vercel retornou **success**. Isso não comprova por si só que os endpoints ou interfaces funcionam no serviço publicado.
- `trading-v2/index.html`: commit `f70fdc9` adiciona comentário de segurança na leitura de diagnóstico de erros. Não foi executado teste de frontend nesta sessão.
- `.github/workflows/trading-v2-tests.yml`: commit `7f6d811` cria workflow para rodar `npm test` em alterações de `trading-v2/**` e execução manual. **Resultado da execução ainda não verificado:** nenhuma execução retornada na consulta inicial após o commit.
- Consulta à API Vercel para listar deploys foi negada com HTTP 403. Não afirmar confirmação da versão em produção com base somente no status anterior.
- Render exigiu seleção explícita de workspace e, portanto, **não foram inspecionados serviços nem logs**.
- **Próxima ação**: consultar resultado do workflow novo, investigar falhas se existirem; verificar URL oficial do deploy e estado em tempo real de `/api/agent-diagnostics`, principalmente NOVA; auditar persistência e coleta do Render após seleção do workspace pelo usuário.


## 11. Consolidação de auditoria — 24/11/2026

**Alterações concretas desta etapa**
- `3248b09`: frontend mantém a carteira paper visível quando a resposta JSON do diagnóstico falha; acrescenta horário do último candle a cada cartão.
- `37b5a1a` e `918a7a7`: README do Trading Agent V2 reescrito para identificar fontes sintéticas, dados públicos Binance, motor paper e requisitos de persistência/hospedagem; link do workflow consolidado.
- `e3328db`: adiciona teste HTTP de integração exercitando `/health`, `/api/agent-diagnostics`, `/api/status` e `/api/paper`, sem autorizar execução financeira real.
- `9afbb4f`: remove workflow duplicado e mantém o anterior `.github/workflows/trading-agent-v2.yml`, que já executa validação de sintaxe e `npm test`.
- `918a7a7`: documentação aponta novamente para o workflow vigente.

**Testes realmente confirmados**: GitHub Actions, run ID `45426839352`, commit `e3328dbb1d7bd081f2b6f8d684c0550a6a5deece`: **136 testes, 136 aprovados, 0 falhas, 0 ignorados**. Workflow também aprovou validação de sintaxe. Link: https://github.com/wallissonghost-code/trading-agent/actions/runs/45426839352 . Isto confirma comportamento no CI para aquele commit, não estado de deploy.

**Hospedagem / limitações verificadas**
- Uma busca do Vercel por associação ao repositório `wallissonghost-code/trading-agent` informou **não haver projeto vinculado**. Os checks do GitHub chamados Vercel redirecionam a um projeto de nome **`fut-live-panel`**, que não deve ser usado como prova de deploy do Trading Agent.
- A integração Render retornou um workspace acessível denominado `My Workspace`, mas exige confirmação explícita do usuário para selecioná-lo antes da consulta de serviços/logs. Não houve acesso aos serviços nesta etapa.
- **Não confirmado**: aplicação de trading online, URL pública atual, comportamento dos robôs ao vivo, execução 24/7 ou persistência no Render.

**Status de entrega**: código do diagnóstico integrado, documentação e testes no CI aprovados; **validação de produção ainda pendente**, especialmente serviço Render e diagnóstico em tempo real do NOVA. Não chamar o produto de “100% pronto em produção” sem essas evidências.

**Próxima ação obrigatória**: após o usuário confirmar o workspace Render correto, consultar serviço, deploys e logs; testar `/health`, `/api/paper` e `/api/agent-diagnostics` na URL real; validar armazenamento e coletor. Somente depois declarar deploy operacional.


## 12. Render e Supabase verificados — 24/11/2026

**Workspace autorizado:** Render `My Workspace` (confirmado pelo usuário). Serviço: `trading-agent`, ID `srv-dc28e4uc6qcc73eq0940`, URL `https://trading-agent-4d0a.onrender.com`, repo `wallissonghost-code/trading-agent`, branch `trading-agent-v2`, **plano free**, `autoDeploy=yes`. Não foram contratados serviços pagos nem habilitadas ordens reais.

**Deploy comprovado:** `195081963d0ae32ee1f94971edd8c53ce3600a80` foi listado como `live` no Render (deploy `dep-dc2qsvh5vhsc738eb560`); logs: Node iniciou em porta 10000, `Paper storage selected: supabase`, `Paper storage initialized: supabase`, e banner `Your service is live`. Build registrou 136 testes passando, sem falhas.

**Supabase identificado:** projeto `trading-agent`, ref `ieaqsfotzsnwjqtppgfd`, ACTIVE_HEALTHY. Na consulta, banco tinha 1 carteira paper, 457 decisões persistidas (153 BTC, 152 ETH, 152 SOL), 14 registros no ledger, 71 candles prospectivos e 3 estados de monitoramento. Conferir contagem novamente antes de reportar valores atuais.

**NOVA, causa comprovada de WAIT:** último snapshot pesquisado em `2026-11-24T15:50:07.917Z` mostrou `ETHUSDT` ação `WAIT`, motivo `EMA_TREND_NOT_BULLISH`, EMA 9 = 1680,6478, EMA 21 = 1685,3344, RSI14 = 43,3230, sem posição aberta. A base mostra ao menos 1 entrada virtual `BUY` histórica em ETHUSDT: **o NOVA operou no passado**, mas aguardou na decisão analisada. Não prometer sinais futuros nem ajustar estratégia para forçar entradas.

**Frescura dos dados:** em `2026-11-24T16:39:48Z`, o último estado paper gravado era `2026-11-24T15:50:07Z`: **49,7 minutos** de atraso. Candles prospectivos e monitoramento também tinham últimos registros perto de 15:50 UTC. Isso demonstra interrupção da coleta recente; é compatível com o spin-down gratuito do Render, mas não comprova sozinho o motivo exato. O plano gratuito suspende web services após 15 minutos sem tráfego recebido (docs Render: https://render.com/docs/free). Não há garantia de pesquisa contínua 24/7 no plano free; não contornar essa limitação com pings artificiais.

**Alteração corretiva:** commit `4f68365493708b6f56520ee84e326f162de19a44` alterou `trading-v2/index.html`: modo de papel não diz mais `PAPER ONLINE` se algum robô indicar erro, sem dados ou coleta atrasada; se status não vier, mostra `STATUS NÃO VERIFICADO`. Workflow GitHub Actions desse commit teve `success`, com validação de sintaxe e suíte de testes.

**Documentação:** commit `9eaba4d3558611cd04510d3aaf7be88cae9931a4` esclareceu no README a hibernação do plano free e o limite de persistência versus continuidade de coleta.

**Limitações dos métodos:** acesso HTTP direto aos endpoints públicos falhou no ambiente de consulta (ferramenta web sem acesso ao endereço e execução local sem DNS); a verificação equivalente contou com status real do Render, logs de inicialização, CI e consultas SQL de dados persistidos. Não declarar resultado de requisição HTTP externa que não foi obtido. API HTTP é exercitada em testes automatizados.

**Próximas verificações:** conferir status final dos deploys `4f683654` e `9eaba4d` e sucesso do CI correspondente; checar se os candles retornaram após novo deploy; antes de qualquer afirmação 24/7, decidir infraestrutura apropriada com consentimento explícito sobre eventuais custos. Priorizar resolução de falhas comprovadas, sem forçar operações ou alterar risco.


### Retomada da coleta após a correção
- Render confirmou o deploy `4f683654` como **live** em `2026-11-24T16:40:54Z`; o CI do mesmo commit concluiu com sucesso.
- Consulta SQL em `2026-11-24T16:41:18Z`: `trading_paper_states.updated_at = 2026-11-24T16:40:55.528Z`, **0,4 minuto** antes da consulta. O registro persistente voltou a avançar após o novo deploy.
- O commit `9eaba4d` com documentação também foi publicado como **live** em `2026-11-24T16:41:25Z` e seu workflow CI terminou com sucesso.
- A última atualização exclusivamente documental não muda decisões, risco ou estratégias. Sua publicação pode estar em andamento durante a gravação deste registro.
- Observação: o progresso após o deploy confirma uma retomada pontual, **não 24/7**. O plano Render free pode suspender o processo novamente após inatividade.


## 13. Diagnóstico do NOVA por exposição — 2026-11-24

**Observação confirmada no Supabase** em `2026-11-24T19:17:59Z`: último estado paper persistido `2026-11-24T17:55:44Z`, atraso 82,3 minutos. Última decisão ETHUSDT/NOVA: `WAIT`, `CAPITAL_OR_RISK_LIMIT`, EMA9 1680,64 > EMA21 1678,86, RSI14 52,45, posição ETH ausente. Havia posição BTC aberta com notional de entrada ~US$ 4.917, próxima/acima do limite de exposição máximo de 50% do patrimônio paper; não havia folga para uma compra ETH de US$ 10. Portanto, para essa decisão o motivo específico foi **limite de exposição**, não um erro técnico, nem falta de sinal. Não abrir posição só para melhorar estatísticas.

**Implementado sem mudar execução ou regras de risco**:
- `79cf99b`: exporta classificador informativo `classifyPaperEntryBlock` e salva gates `portfolioExposureAvailable` e `exposureRemainingUsdt` para novas decisões.
- `bb6562c`: traduz `PORTFOLIO_EXPOSURE_LIMIT` no diagnóstico por robô.
- `b6fd5fd`: mostra razão específica e gate de exposição na interface, com `Não avaliada` para decisões históricas anteriores à implementação.
- `164e2f0`: teste para evitar confundir bloqueio de exposição com orçamento geral e confirmar que o classificador não cria ordens.
- A suíte de testes e o deploy mais recentes devem ser conferidos antes de declarar a atualização em produção.

**Limitação operacional**: serviço web Render plano gratuito pode suspender, causando lacunas de candles. Não afirmar disponibilidade 24h; não habilitar trading real nem contratar serviços.


## 14. Auditoria de estabilidade — 24/11/2026 (18:09 Brasília)

**Estado da infraestrutura na consulta:** Render `trading-agent` mostrou deploy `755549151` como `live`, plano `free` mantido, autodeploy no branch `trading-agent-v2`. No Supabase às `2026-11-24T21:09:58Z`, o último snapshot persistido foi `2026-11-24T19:30:46Z`, com atraso de **99,2 minutos** e `lastError={}`. Isto mostra que o processo não está registrando candles a cada cinco minutos enquanto inativo. A hibernação do serviço free é uma explicação provável, mas a leitura do banco sozinha não demonstra a causa.

**NOVA:** última decisão na mesma consulta foi `WAIT` / `EMA_TREND_NOT_BULLISH`, RSI `44.99`; o motivo da última decisão pode mudar a cada candle. A detecção de bloqueio por exposição implementada em commits anteriores permanece válida para o caso anterior; não apresentar como razão permanente do robô.

**Correção desta etapa, sem alterar trading, taxas nem risco:**
- Commit `f7c03ac`: `/api/agent-diagnostics` passa a expor `collectionHealth` com `CURRENT`, `STALE`, `ERROR`, `INSUFFICIENT_DATA` ou `PARTIAL`, `allCurrent` e `lastCandleCloseAt`.
- Commit `0258ff7`: testes de regressão da classificação agregada.
- Commit `cf040166`: sala dos robôs apresenta aviso `collectorWarning` de coleta atrasada, falta de dados, falhas e ausência de garantia de execução 24h no plano gratuito.
- Commit `754be50`: teste automatizado do aviso visual e semântica acessível.
- **Publicação/testes**: verificar o último workflow GitHub e o último deploy Render; estavam em andamento na consulta inicial. Não registrar sucesso até confirmar.

**Pendência estrutural:** a coleta paper baseada no timer do processo web Render free não é 24/7. Não usar pings artificiais para simular produção contínua. Alternativas futuras dependem de uma mudança explícita de infraestrutura/custos ou arquitetura de coleta dirigida por eventos, sem retrocriar candles perdidos.


## 15. Continuidade segura após hibernação — 24/11/2026

**Problema real:** a aplicação web gratuita no Render pode parar de executar timers e perder várias velas de cinco minutos. Antes desta mudança o motor `processCandle` podia avançar diretamente do último candle antigo para o mais recente, ocultando o intervalo não observado e simulando execução sem histórico completo.

**Implementação no branch `trading-agent-v2`:**
- `66ead5f` em `trading-v2/paper.js`: ao detectar salto maior que um intervalo de 5 minutos por mercado, grava `dataGaps` no snapshot persistido e toma uma decisão `WAIT` (sem compra ou venda simulada) na primeira vela da retomada. Se há posição virtual aberta, grava `gapLocks` e mantém a posição em quarentena nas próximas velas, evitando preenchimentos hipotéticos de stop e alvo para períodos não observados. Preserva capital, trades e versão de esquema `schema:1`, com compatibilidade retroativa de estados antigos.
- `9eba00c`: testes de lacuna, não preenchimento fictício, trava persistente entre reinícios e migração retrocompatível.
- `c62c362`: `/api/agent-diagnostics` informa `gapLocked`, `lastGap`, estado `LACUNA_HISTORICA` e saúde agregada `GAP_LOCK`; coleta de fato atrasada continua priorizada como `STALE`.
- `3a5fcc2`: testes do diagnóstico de quarentena.
- `a5139f6`: sala visual exibe aviso específico, motivo `DATA_GAP_POSITION_LOCK` e risco de intervalos perdidos.
- `14eb6d3`: teste da apresentação do bloqueio.
- `1c36d75`: explica os limites no README e a necessidade de reconciliação antes de retirar a trava.

**Testes comprovados:** GitHub Actions `45489008161`, commit `14eb6d34c41c725929fb27e4e0e44a1bcda35e55`: **147 testes aprovados, 0 falhas, 0 ignorados**, com validação de sintaxe. Link: https://github.com/wallissonghost-code/trading-agent/actions/runs/45489008161 . As alterações posteriores a esse commit são documentais; devem ter seu deploy final confirmado no Render.

**Atenção para a operação:** trancar uma posição virtual cuja trajetória não foi totalmente observada é uma escolha conservadora e deliberada. Não desbloquear, eliminar ou liquidar a posição sem definir procedimento de reconciliação. Os dados históricos e a carteira persistente não são resetados. Este mecanismo não restaura candles nem cria simulações retrospectivas de execução.

**Pendência de infraestrutura:** plano Render gratuito continua sujeito à hibernação; a proteção de lacunas não garante execução 24/7. É necessário consultar status de deploy e logs antes de afirmar estabilidade da última versão.


## 16. Auditoria de reconciliação de lacunas — 24/11/2026

**Objetivo:** permitir revisão segura de posições virtuais em quarentena por ausência de candles, sem criar saídas retrospectivas ou alterar ordens.

**Código implementado**
- `trading-v2/gap-reconciliation.js` (`b1ffd450`): função pura `inspectGapReconciliation` valida continuidade de candles Binance Spot de 5 minutos desde o último candle registrado antes da lacuna até o último candle paper. Retorna `MANUAL_REVIEW_REQUIRED`, `HISTORY_INCOMPLETE`, `INSUFFICIENT_EVIDENCE` ou `NO_QUARANTINE`, e classifica primeiro possível toque em stop, alvo ou ambos na mesma vela. **Um toque não comprova ordem executada nem permite desbloqueio**.
- `trading-v2/gap-reconciliation.test.js` (`c0a95b66`): testes de cobertura completa/incompleta, dados inválidos/duplicados, ambiguidade de OHLC, ausência de autorização e imutabilidade do estado.
- `trading-v2/server.js` (`e7df26cc`): rota `GET /api/gap-reconciliation`, consulta até 1000 candles públicos somente para ativos com `gapLocks=true`, nunca altera carteira, não requer credenciais de exchange e não possui POST de desbloqueio.
- `trading-v2/index.html` (`f9632638`): aviso de auditoria no painel quando houver quarentena; mostra a classificação sem permitir liberação da posição.
- `trading-v2/agent-diagnostics.api.test.js` (`bee34afa`): teste HTTP do endpoint de auditoria sem trava.
- `trading-v2/ui.test.js` (`529cad93`): confirma avisos de somente leitura.
- `trading-v2/README.md` (`31c482e2`): descreve limites e critérios da auditoria.

**Testes confirmados:** GitHub Actions run `45490486702` no commit `529cad93`, **157 aprovados, zero falhas, zero ignorados**. Link https://github.com/wallissonghost-code/trading-agent/actions/runs/45490486702.

**Deploy:** Render informou commit `f9632638` como `live` em `2026-11-24T21:22:53Z`, contendo módulo, API e interface. Commits posteriores eram testes/documentação e a publicação final deve ser verificada separadamente. Não houve mudança do plano gratuito.

**Estado observado do Supabase:** em `2026-11-24T21:23:18Z`, `trading_paper_states.updated_at=2026-11-24T21:20:03Z`, com `gapLocks={}`, `dataGaps={}` e posição BTCUSDT virtual ainda aberta. Não havia quarentena ativa para avaliar nesse instante. Nunca mutar dados para simular ocorrência de lacuna em produção.

**Limites:** nenhum método automatizado de reconciliação efetiva/desbloqueio foi autorizado ou implementado. Evidências OHLC não revelam a ordem intravela e não podem ser tratadas como fills reais. A implantação do Render free pode dormir, o que requer monitoramento honesto e eventual infraestrutura apropriada para coleta contínua.


## 17. Procedimento administrativo sem mutação — 24/11/2026

**Situação observada:** o Render confirmou commit `ef2c632c` como `live`. Supabase às `2026-11-24T21:27:29Z` mostrou `gapLocks={}`, `dataGaps={}` e posição virtual BTCUSDT existente. Nenhuma liquidação/desbloqueio foi feita.

**Código desenvolvido na branch `trading-agent-v2`:**
- `trading-v2/gap-review-plan.js` (`eb4c3e3`): gera dossiê de revisão administrativa somente leitura para cada ativo, com hash SHA-256 das evidências da posição, lacuna, decisão e análise de candles. Estados: `NO_ACTIVE_CASE`, `EVIDENCE_INCOMPLETE`, `AMBIGUOUS_MANUAL_REVIEW`, `MANUAL_REVIEW_READY`. Mesmo `MANUAL_REVIEW_READY` **não** autoriza destravar ou contabilizar um trade.
- `trading-v2/gap-review-plan.test.js` (`7379eaf`): testes para hash estável, detecção de mudança do snapshot, incerteza OHLC, ausência de autoridade financeira e não mutação.
- `trading-v2/server.js` (`8d14cee`): acrescenta `administrativeReview` ao relatório `GET /api/gap-reconciliation`, aproveitando os candles já consultados, sem novo endpoint mutável.
- `trading-v2/index.html` (`cf89469`): exibe identificação do dossiê e motivo de revisão humana, sem botões de aprovação.
- Testes HTTP/UI em `5b0d93e`, `1b2efda`, `0b5514e`. O teste UI inicial falhou por expressão de busca incorreta e foi corrigido em `0b5514e`.
- `trading-v2/README.md` (`60099e3`): documentação do procedimento e pré-requisitos de autorização, controle de concorrência e auditoria para eventual implementação futura.

**Testes verificados:** GitHub Actions run `45491492524` no commit `0b5514e` passou **165/165 testes, 0 falhas e 0 ignorados**, incluindo validação de sintaxe. Link https://github.com/wallissonghost-code/trading-agent/actions/runs/45491492524. Verificar novamente a última publicação no Render, pois `60099e3` é posterior (somente documentação).

**Segurança:** nenhuma opção de aprovação/POST de desbloqueio existe, e nenhuma alteração foi feita nas posições reais ou virtuais do banco. A autorização para projeto/trabalho não é autorização para liquidar uma posição em quarentena com premissas de execução não verificáveis. Uma futura mutação exige autenticação administrativa real, confirmação caso a caso, hash de estado conferido e ledger append-only transacional.


## 18. Isolamento e autenticação da revisão administrativa — 24/11/2026

**Diagnóstico de segurança:** a rota pública `GET /api/gap-reconciliation` incluía `administrativeReview`, com detalhes de posição, evidências e hashes que pertencem ao fluxo restrito. Foi removido esse acoplamento: o relatório público agora contém apenas o resultado read-only da auditoria de candles.

**Implementação**
- `trading-v2/admin-access.js`, commit `ab5db91`: verificação de `Authorization: Bearer` com comparação de digest SHA-256 em tempo constante. Sem `ADMIN_REVIEW_TOKEN` de pelo menos 32 caracteres, acesso indisponível (fail-closed). Nunca registra ou retorna token.
- `trading-v2/admin-access.test.js`, commit `10c8a18`: credencial correta/incorreta, ausência de configuração e não divulgação.
- `trading-v2/server.js`, commit `9bfda91`: separa `/api/gap-reconciliation` (público, sem dossier administrativo) de `GET /api/admin/gap-review` (restrito). Responde HTTP 503 sem configuração ou HTTP 401 com token inválido; método POST continua 405. Nenhum método altera posição, ledger ou `gapLocks`.
- `trading-v2/index.html`, commit `a3f6369`: painel público não mostra mais `caseId` nem `evidenceSha256`; apenas indica que o dossiê detalhado é restrito.
- `trading-v2/server.js`, commit `6d6c8fd`: log de acesso administrativo com horário, rota e status de autorização; sem credencial, IP, cabeçalhos ou dados privados. **Esse log operacional Render não é ledger append-only durável**.
- Testes ajustados `b28eaf7`, `e92f5c3`, `70f3111`: reforçam o isolamento público/restrito e autenticação HTTP. Falhas intermediárias do CI ocorreram porque testes antigos ainda esperavam `administrativeReview` na API pública. Corrigidos e suite aprovada.
- `trading-v2/README.md`, commit `f235be3`: documenta variável `ADMIN_REVIEW_TOKEN`, regras, acesso sem custo e limite da auditoria atual.

**Evidência de testes:** GitHub Actions run `45493482992` no commit `70f3111`: **169 testes, 169 aprovados, 0 falhas/ignorados**. Link: https://github.com/wallissonghost-code/trading-agent/actions/runs/45493482992.

**Segurança operacional:** não foi gerada credencial administrativa nem definida `ADMIN_REVIEW_TOKEN` no Render. Por padrão, a rota de administração permanece indisponível; não publicar o segredo no frontend/GitHub/URLs. Para uso futuro, gerar segredo forte e instalar somente no servidor, preferencialmente com autenticação multiusuário e auditoria durável. Não há desbloqueio, liquidação, ordens reais ou autorização financeira.

**Verificação de deploy:** checar o commit de produção mais recente após essas alterações. O CI da versão testada passou; resultado de deploy deve ser reportado separadamente.


## 19. Supabase audit e custo Render — 24/11/2026

**Solicitação:** avançar com trilha persistente de acesso administrativo e pesquisar custo para os robôs rodarem automaticamente. **Nenhuma compra/upgrade foi autorizada ou feita**.

**Banco Supabase (projeto `trading-agent`, ref `ieaqsfotzsnwjqtppgfd`)**
- Arquivos SQL versionados: `trading-v2/sql/admin-audit-schema.sql` (`ba76f02`) e `trading-v2/sql/admin-audit-log-route.sql` (`59037e4`).
- Migrações reais aplicadas com sucesso: `trading_admin_access_audit_20261124`, `trading_admin_audit_log_route_20261124`.
- Nova tabela `public.trading_admin_access_audit`: `id`, `portfolio_id`, `event_type`, `outcome`, `route`, `occurred_at`; sem tokens, IP, posições ou PnL.
- RLS ativa, sem políticas para `anon`/`authenticated`; privilégios públicos explicitamente revogados. `service_role` pode `SELECT`/`INSERT` mas não `UPDATE`/`DELETE`; gatilhos bloqueiam UPDATE, DELETE e TRUNCATE. Não descrever como criptograficamente inviolável, pois administradores privilegiados continuam controlando a base.
- Verificação SQL confirmou `anon_read=false`, `authenticated_read=false`, `service_insert=true`, `service_read=true`, `service_update=false`, `service_delete=false`, e gatilhos habilitados. O advisor Supabase sinalizou `rls_enabled_no_policy` (INFO); intencional para tabela exclusivamente de serviço, link https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy .
- `trading-v2/supabase-store.js` (`205f882`): `appendAdminReviewAccess` e `listAdminReviewAccess` restritos ao backend.
- `trading-v2/server.js` (`de2f680`): grava tentativa administrativa no Supabase. Mesmo com token correto, `/api/admin/gap-review` devolve HTTP 503 caso a gravação durável falhe; nova rota protegida `GET /api/admin/audit-log` consulta últimos eventos após registrar sua própria autorização. Credencial de admin `ADMIN_REVIEW_TOKEN` permanece **não configurada**.
- Testes novos de fail-closed sem persistência em `7107239`, de adaptador em `5b24766`; um CI intermediário falhou antes do ajuste de expectativa, corrigido depois. Workflow run `45494262385` passou **171 de 171 testes**. Link https://github.com/wallissonghost-code/trading-agent/actions/runs/45494262385 .
- Documentação completa em `trading-v2/README.md` (commit `6190ccb`).

**Render e preços checados em 24/11/2026**
- Serviço existente: `trading-agent`, workspace autorizado `My Workspace`, **plano de instância `free`** (não houve mudança).
- O `free` hiberna depois de **15 minutos sem tráfego**; ciclos de trading paper em memória ficam suspensos.
- Render Web Service Starter (ID atual `0.5c-512mb`, nome legado `starter`): **US$ 7/mês** por 1 instância, **0,5 CPU e 512 MB RAM**, não hiberna por inatividade. Cobrança proporcional por segundo do plano de compute; custos adicionais de banda/serviços/impostos podem existir. Plano do workspace separado do de compute. Fontes: https://render.com/pricing https://render.com/docs/free https://render.com/docs/compute-plans .
- Memória observada nas amostras do serviço pelo Render foi inferior a aproximadamente **170 MB**, sugerindo que 512 MB pode bastar inicialmente; CPU/carga e continuidade real precisam ser medidas em execução prolongada.
- Referência cambial de 24/11/2026 BCB PTAX ~R$ 5,857 por dólar indica base de cerca de **R$ 41/mês** antes de IOF, spread ou taxas e variação cambial; é estimativa, não cobrança confirmada.
- Não contratar sem autorização expressa para o valor e aceitar que Starter evita idle sleep, mas não garante 100% de uptime.

**Próxima etapa:** validar último deploy e saúde dos dados; decidir upgrade somente se o usuário autorizar o custo explicitamente. Implementar eventual painel administrativo com autenticação multiusuário e auditoria transacional antes de qualquer ação de mutação.


## 20. Proteção contra candles incompletos e marcas não persistidas — 24/11/2026

**Contexto:** o plano Render Free permanece em uso, sujeito à hibernação. Consulta Supabase `2026-11-24T22:01:28Z` mostrou snapshot atualizado há menos de um minuto, `gapLocks={}`, `dataGaps={}`, `lastError={}` e posição paper BTCUSDT ainda aberta. Não iniciar ordem real ou contratar hospedagem.

**Implementação concluída**
- Commit `ff6e16d` em `trading-v2/paper.js`: nova função `assertPaperCandleContinuity` recusa janela irregular dos últimos 35 candles com validação de OHLC, timestamps e incrementos exatos de cinco minutos. É aplicada antes da primeira mutação da conta e antes de avaliar a estratégia, impedindo operações sobre feed parcial não identificado. A diferença entre o último candle persistido e a próxima janela válida permanece sujeita aos bloqueios de lacuna já existentes.
- Mesmo commit: o runner só atualiza `quotes[symbol]` **depois** de validar a vela e confirmar a gravação necessária. Erros de persistência restauram estado anterior e preservam o preço confirmado na exposição de patrimônio.
- Commit `4364df3` em `trading-v2/paper.test.js`: testes adicionais de candles internos ausentes, OHLC inválido, intervalos adulterados, sequência correta e rollback de preços sem gravação durável. CI run `45496937200` confirmou **175 testes aprovados, zero falhas, zero ignorados**: https://github.com/wallissonghost-code/trading-agent/actions/runs/45496937200 .
- Commit `07d7f3f` atualiza `trading-v2/README.md` com o comportamento fail-closed.

**Publicação:** Render confirmou `ff6e16d` como `live` em `2026-11-24T22:02:16Z`; a publicação mais nova `4364df3` (somente testes) ainda estava em build e `07d7f3f` (somente documentação) estava enfileirada na primeira consulta. Confirmar o último deploy após o fim da fila.

**Limites:** exigência de 35 candles consecutivos pode interromper decisões quando o feed de mercado tem buracos; é deliberado para impedir resultados artificiais. Não preenche dados retrospectivamente, não impede o Render Free de dormir, não modifica regras de risco e não garante rentabilidade.


## 21. Diagnóstico de qualidade dos testes paper — 24/11/2026

**Meta:** distinguir evidências de funcionamento da carteira paper das observações independentes dos estudos shadow, evitando confundir histórico recebido com execução virtual real.

**Implementação (branch `trading-agent-v2`)**
- `ffcf4b8`: novo módulo `trading-v2/paper-evidence.js`. Reúne estado persistido do motor paper (último candle por ativo, frescor, erros, posições, `gapLocks`, última lacuna), amostras recentes de trades e cobertura **independente** do coletor shadow 6h/24h. Detecta falta de evidência histórica, coleta atrasada e lacunas sem inferir uptime do Render. O diagnóstico não altera carteira, não habilita ordens reais, não compra hosting, nunca promove automaticamente estratégias.
- `9ab35ff`: `trading-v2/paper-evidence.test.js` com 6 testes de integridade, indicadores incompletos, imutabilidade, diferença shadow versus paper e bloqueio de promoção.
- `2f3d26b`: nova rota de leitura `GET /api/paper-evidence`, que consulta os relatórios existentes `getMonitoringTimeline()` e `getMonitoringCoverage()` e usa `paper.status()`, sem gravar observações falsas.
- `fa3b9e6`: seção recolhível no painel **Qualidade do teste dos robôs • PAPER**, com cards por robô, últimos candles e ressalvas; atualiza quando a aba é aberta.
- `7907a42`, `8a840bb`: testes de API e UI; `2ece0da` atualiza `navigation.test.js` para incluir o carregamento do novo diagnóstico. Houve falhas transitórias de CI devido à asserção de navegação antiga; todas corrigidas.
- `63713aa`: documentação do significado e limites dos novos indicadores no README.

**Evidência de testes:** CI run `45512566327` commit `2ece0da`: **182/182 testes passaram**, 0 falhas/ignorados, incluindo validação JS. URL https://github.com/wallissonghost-code/trading-agent/actions/runs/45512566327 .

**Deploy confirmado:** Render `srv-dc28e4uc6qcc73eq0940` recebeu `2ece0da` como `live` em `2026-11-24T23:45:37Z`. O commit `63713aa` é somente documentação e estava em build no momento da consulta; conferir versão posterior se necessário. O plano de instância permanece **free**, sem contratação.

**Limite principal:** a cobertura shadow não prova uptime do paper. Ainda não existe um diário paper com 7 dias completos de slots auditados; por isso o diagnóstico **não declara o projeto pronto para trading real nem justifica automaticamente a migração para US$ 7**. Próximo aperfeiçoamento: coletar e persistir slots reais do próprio motor paper, com tratamento de reinícios e lacunas, sem backfill retroativo.


**Ocorrência de operação após deploy — 24/11/2026 23:46 UTC:** consulta ao Supabase confirmou `gapLocks.BTCUSDT=true`, `dataGaps.BTCUSDT.missedCandles=16`, detecção `2026-11-24T23:44:21.602Z`, último motivo `DATA_GAP_POSITION_LOCK`; posição virtual BTCUSDT continua intacta. A diferença entre o último candle antigo (`1795558499999`) e o candle de retomada (`1795563599999`) levou à quarentena. **Não comprova a causa da interrupção**: pode ser suspensão/redeploy/coleta. Não reconstituir trades, não alterar posições ou desbloquear; esta ocorrência reforça a necessidade de revisão histórica e instrumentação própria paper.


## 22. Diário atômico do paper runner e cobertura verdadeira por motor — 25/11/2026

**Meta:** observar candles realmente processados pelo paper runner por 24h e 7d, sem confundir com `shadow`/backtests e sem backfill artificial. Plano Render **free** mantido; ordens reais desativadas; posição paper BTC anteriormente quarentenada não foi alterada manualmente.

- `trading-v2/sql/paper-candle-journal.sql` (commit `952f8af`): tabela nova `trading_paper_candle_journal`, chave `(portfolio_id,symbol,candle_close_time)`, RLS ativo, sem leitura pública, `service_role` só INSERT/SELECT, triggers para bloquear UPDATE/DELETE/TRUNCATE. **MIGRAÇÃO REAL aplicada:** `paper_candle_atomic_journal_20261125` no projeto Supabase `ieaqsfotzsnwjqtppgfd`.
- RPC `trading_commit_paper_candle` executa, na mesma transação PostgreSQL, CAS do cursor paper `previousClose`, gravação de `trading_paper_states.state` e inserção única de candle journal. Falha de parte da transação aborta tudo. Lógica de trading e limites permanecem intactos.
- RPC somente leitura `trading_paper_journal_report` retorna valores observados para cada mercado em 24h (288 candles esperados) e 7d (2016 esperados). Verificada diretamente com SQL: 0 registros nos 3 mercados antes do primeiro ciclo no novo código. Não extrapolar uptime da ausência de registros.
- `trading-v2/supabase-store.js` (commit `2793383`) agora executa RPC atômico no `save(state,{journal})`; na carga inicial sem processamento conserva a gravação `save(state)` legada.
- `trading-v2/paper.js` (commit `cbdd69b`) passa símbolo, horário do candle, cursor anterior e decisão/razão; em rejeição remota restaura estado anterior e interrompe o runner, impedindo trade sem journal.
- `trading-v2/server.js` (commit `91df437`) expõe GET `/api/paper-journal` para relatório somente leitura. `trading-v2/index.html` (commit `933bed4`) mostra números paper 24h/7d junto dos números shadow, explicitamente distintos.
- Testes: `trading-v2/supabase-store.test.js` (`5b07b5a`) cobre 1 só RPC atômico por candle, confirmação, validação de payload e falhas; `trading-v2/paper.test.js` (`f1a2e75`) verifica deduplicação e rollback; `trading-v2/ui.test.js` (`2be8e07`) prova labels distintos. **GitHub Actions 45543660581** aprovou **188/188**, sem falhas. https://github.com/wallissonghost-code/trading-agent/actions/runs/45543660581 .
- `trading-v2/README.md` atualizado em `040581a`, inclui limites de evidência. A tabela foi criada vazia intencionalmente: não houve retroatividade, liquidação ou reset de carteira. A RPC de relatório foi verificada diretamente em produção com 0/288 e 0/2016 antes de uma primeira execução nova.
- Render `srv-dc28e4uc6qcc73eq0940` confirmou commit `f1a2e75` **live** (25/11/2026 03:59:14Z), incluindo toda lógica e UI funcional; commits posteriores são apenas testes e documentação, podem ainda estar em build.

**Próximo passo:** verificar primeiros commits da tabela durante as próximas velas observadas pelo Free e usar relatório 7d para aferir consistência da coleta. Não afirmar 7 dias de evidência antes que sejam obtidos nem prometer atividade sem interrupções no Render gratuito.


## 23. Monitor externo gratuito de inatividade Render — 25/11/2026

**Pedido expresso:** configurar monitor gratuito para reduzir hibernação do serviço Render Free sem pagar, executar ordens reais ou alterar o estado paper.

**Implementação:** GitHub Actions em `.github/workflows/trading-agent-health-monitor.yml`, commit `61255dd`, na branch padrão `trading-agent-v2`. Cron de 10 em 10 minutos, nos minutos 03,13,23,33,43,53 UTC, mais acionamento `workflow_dispatch`. Um job com `permissions: contents: read`, `timeout-minutes: 4`, `curl --fail` com timeout e validação JSON via `jq` acessa somente `GET https://trading-agent-4d0a.onrender.com/health`. Não há novas credenciais nem segredos de API. A rota `/health` já existia em `server.js` e não efetua ações sobre carteira/DB. Arquivo confirmado via fetch remoto após o commit.

**Documentação:** README atualizado commit `2b28857`.

**Limites obrigatórios:** GitHub cron só roda na branch padrão, pode atrasar ou ser descartado, e pode ser desativado após inatividade; no Render Free, tráfego regular pode reduzir suspensão após 15 min sem requisição, mas não impede reinícios ou limites de horas. Portanto, o cron **não garante funcionamento 24/7**, candles paper efetivamente gravados devem continuar sendo auditados pelo diário persistente. O primeiro run agendado **ainda não foi confirmado**; o ambiente não conseguiu acessar a URL Render externamente para teste de ponta a ponta. Conferir GitHub Actions → Trading Agent V2 — Monitor gratuito, validar execuções reais e os primeiros candles seguintes. Nenhum custo pago autorizado.


## 24. Auditoria de hibernação e contingência independente do GitHub — 25/11/2026

O usuário solicitou **varredura completa** do monitor Render/GitHub e continuidade paper, sem custos/negociação real.

**Evidências:**
- Workflow `.github/workflows/trading-agent-health-monitor.yml` está na branch padrão `trading-agent-v2`, com `schedule` a cada 10 minutos, `workflow_dispatch` e `push` apenas para alterações no arquivo. Duas execuções **push** tiveram sucesso (GitHub runs `45602331033`, `45602629722`), porém **nenhuma com evento `schedule`** entre os registros recuperados até aproximadamente 09h36 BRT. Portanto, testes comprovam que o código e o endpoint estão corretos; o agendamento periódico via GitHub **não estava comprovado**. Documentação oficial informa que eventos scheduled podem atrasar/ser descartados sob carga; motivo específico desta conta ainda não demonstrado. NÃO afirmar GitHub cron funcionando.
- Serviço Render `srv-dc28e4uc6qcc73eq0940`: plano `free`, eventos de deploy mais recentes `succeeded`, sem evidência direta de falha de publicação. Hibernação gratuita é risco estrutural.
- Supabase `ieaqsfotzsnwjqtppgfd`: às 09h36 BRT, contagem real `ALPHA=9 / NOVA=8 / ORION=8`; gap de até 82 candles (410 min) entre candles consecutivos registrados no diário. A ausência de candles comprova lacunas da **coleta paper**, não a causa ou uptime exato do Render. BTC permanece `gapLocks.BTCUSDT=true`, sem unlock/reset.
- Infraestrutura Supabase já possui `pg_cron 1.6.4` e `pg_net 0.20.4`; nenhum job cron anterior. Teste HTTP pela própria extensão `net.http_get('/health')` recebeu `HTTP 200`, `ok=true`, `name=trading-agent`, `mode=SIMULATION_ONLY`, `uptimeSeconds=4` (request id **46**, 12:36:59Z).
- Foi instalado novo **cron próprio e independente do GitHub**, id **3**, `jobname='trading-agent-render-health-10m'`, expressão `7,17,27,37,47,57 * * * *` UTC, `active=true`, somente GET no Render sem segredos. Origem versionada no repo `trading-v2/sql/render-health-cron.sql`, commit `850409e`. README atualizado commit `990706d`.
- A consulta após instalar revelou `cron.job_run_details` **ainda vazio** e a próxima execução estava para uma janela futura. **A configuração do job está ativa, porém seu disparo automático e o resultado HTTP periódico ainda não estão comprovados** até a próxima consulta. O monitor horário ChatGPT foi atualizado com sucesso para consultar `cron.job`, `cron.job_run_details`, `net._http_response` e os candles paper, alertando na ausência de run ou resposta.
- Após teste manual HTTP, o diário avançou para `ALPHA=10, NOVA=9, ORION=9` em 12:37Z; não houve backfill.
- Sem mudanças de estratégias, carteira, permissões, plano Render ou operações reais. O novo cron é gratuito dentro da infraestrutura preexistente, mas sujeito a cotas/limites do plano e não oferece SLA.

**Próxima verificação crítica:** confirmar `cron.job_run_details.status` da primeira execução real do job 3, correlacionar o `net._http_response.status_code=200` e conferir crescimento de `trading_paper_candle_journal` nas velas seguintes. Se falhar, investigar launcher e pg_net; não declarar solução comprovadamente contínua antes disso.


## 24. Supabase cron efetivamente executado — 25/11/2026 às 10h05 BRT

Verificação após instalação da contingência de monitoramento (tarefa `cron.job` ID 3, nome `trading-agent-render-health-10m`). A consulta direta ao banco retornou:
- Cron ativo com schedule `7,17,27,37,47,57 * * * *` GMT. `cron.job_run_details` registrou execução automática `succeeded` às **12:47Z (09:47 BRT)** e **12:57Z (09:57 BRT)**.
- `net._http_response` registrou respostas **HTTP 200** de verdade para ambas as requisições (`id=47` e `id=48`), sem erro ou timeout; o JSON indicou `ok:true`, `name:trading-agent`, `mode:SIMULATION_ONLY`. Uma terceira resposta HTTP 200 (`id=46`) tinha sido obtida em teste direto às 12:36Z. Portanto, **a execução agendada do Supabase está comprovada**. Não é necessário reiniciar o Render para validar.
- Diário do motor paper às 13:05Z: **ALPHA 16**, **NOVA 15**, **ORION 15** candles com salvamento atômico; `trading_paper_states.updated_at=2026-11-25T13:05:08Z`, `lastError={}`, `gapLocks={BTCUSDT:true}` preservado. Nenhuma operação real, alteração manual de carteira ou custo pago.
- Auditoria de continuidade do diário registrou **duas descontinuidades** por símbolo desde a abertura do diário, somando **94 slots ausentes BTC** e **95 slots ausentes ETH e SOL** entre registros. Essas lacunas são históricas, não comprovação de downtime contínuo; **não preencher retroativamente**.
- Workflow GitHub Actions continua com 2 execuções `push` aprovadas e nenhuma `schedule` confirmada no levantamento até 13:05Z. Supabase Cron agora é a contingência funcional de agendamento, enquanto GitHub fica como caminho adicional em observação.
- Controles: manter Render Free, PAPER ONLY, ALPHA BTC bloqueado; observar 7 dias de journal antes de qualquer avaliação de produção.

**Importante:** os pings 09:47 e 09:57 comprovam a resposta do serviço nesses instantes, **não** a disponibilidade ininterrupta, a coleta de todos os candles ou rentabilidade. As verificações futuras devem comparar diário paper e cron.job_run_details.


---

## 25. Checkpoint de continuidade — 06/12/2026, 04h32 BRT (VER PRIMEIRO EM NOVOS CHATS)

**Propósito:** registrar todas as alterações posteriores à consolidação de 25/11 e o último movimento efetivamente verificado, para que outro chat possa continuar o UN1 Trading Agent V2 sem reiniciar trabalho nem presumir resultados. Esta seção é um resumo factual, **não** uma ordem para modificar a carteira ou habilitar trading real. Registros anteriores permanecem acima como histórico; afirmações antigas de “ainda não implementado” podem ter sido superadas pelos commits posteriores.

### Identificação e serviços

- Repositório: https://github.com/wallissonghost-code/trading-agent
- Branch **correta e padrão**: `trading-agent-v2`; diretório do aplicativo: `trading-v2/`. **Não confundir com a branch `main` / FUT Live.**
- Render: serviço `srv-dc28e4uc6qcc73eq0940`, URL https://trading-agent-4d0a.onrender.com, plano **free**, com deploy automático da branch `trading-agent-v2`.
- Supabase: projeto `ieaqsfotzsnwjqtppgfd` (`trading-agent`, observado ativo/saudável nesta etapa). Carteira persistida em `public.trading_paper_states` com `id='main'`; journal e decisões em tabelas próprias. Não copiar nem mostrar chaves secretas.
- Robôs: ALPHA/BTCUSDT, NOVA/ETHUSDT e ORION/SOLUSDT.
- Modalidade **PAPER_ONLY** / `executionEnabled=false`, sem ordens reais e sem contratação paga.
- Proteção histórica: `gapLocks.BTCUSDT=true` permanece em vigor. **Não desbloquear automaticamente**, não recriar fills perdidos, não editar manualmente saldo, posições ou resultados para “destravar” a operação. A recuperação do serviço não é autorização para liquidar ou desbloquear uma posição em quarentena.

### Diagnóstico que motivou a retomada de 05–06/12

- Vários runs do monitor GitHub em 04–05/12 falharam apesar de `GET /health` responder HTTP 200.
- Logs Render em 05/12 mostraram repetidamente `paper cycle error: Paper runner halted after persistence error: This operation was aborted`. O código anterior interrompia o runner após uma resposta de gravação incerta, deliberadamente *fail-closed*, sem tentar reexecutar uma escrita que poderia ter sido efetivada no Supabase.
- O primeiro monitor de saúde avaliava a disponibilidade HTTP e a prontidão PAPER, mas a falha exigia diagnósticos separados. Não interpretar um `/health` saudável como prova de journal contínuo ou de que o motor de trading está pronto.

### Alterações implementadas na branch `trading-agent-v2` em 06/12

1. Commit `e370f8ab4d1e1f2f63232f2d92ad472a517f486c` — `trading-v2/supabase-store.js`: timeout da requisição de persistência Supabase alterado de **8 s para 20 s**, dando margem a lentidão transitória. Não habilitar tentativas indiscriminadas de POST/RPC que possam duplicar efeitos.
2. Commit `d31761468e5f36faf9ef2fa6f2542f1994d00f81` — `.github/workflows/trading-agent-health-monitor.yml`: monitor registra **categoria sanitizada** do erro PAPER (`TIMEOUT_OR_ABORT`, `REMOTE_5XX`, `REMOTE_4XX`, `OTHER_STORAGE_ERROR`, `NONE`) e falha explicitamente quando a persistência/motor não está pronto, sem expor saldos, posições ou credenciais.
3. Commit `270316c2e86bbe7ec7c242055687cd7dde1f3a90` — `trading-v2/paper.js`: função `validatePaperRecovery(previous, stored)` e retomada a partir do **estado durável recarregado**, sem reexecutar a escrita incerta. Verifica formato básico, `startingCash`, cursor sem regressão para cada símbolo e manutenção de travas `gapLocks`. Em caso de inconsistência, permanece bloqueado.
4. Commit `c2ddd980d3f6525e098e4d4f4ce83b55957b5621` — `trading-v2/paper.test.js`: testes das travas e da recuperação de uma transação de resultado incerto.
5. Commit `119f5f6a0df4e8adfa8bee842d7505c23459bbae` — `trading-v2/paper.js`: janela mínima de **5 minutos** entre a falha de escrita e a tentativa de reler o estado durável, para não sobrecarregar o banco.
6. Commit `842a2bde2c94e929d60c8465b653e97b251ed591` — `trading-v2/paper.test.js`: ajusta teste para a janela obrigatória de 5 minutos.
7. Commit `adf7399fb475e9ad9771d0a74c44a31673b25454` — `trading-v2/paper.test.js`: corrigida a simulação de teste para falhar **apenas na primeira gravação** e então comprovar a retomada; versão final aprovada.

**Comportamento da recuperação:** após erro de persistência, o runner mantém o estado anterior e fica com `ready=false`; após pelo menos 5 minutos tenta `persistence.load()`. Se o snapshot autoritativo não tiver cursors regressivos nem travas removidas, substitui o estado local, limpa o erro, responde `recovered:true` e retoma o processamento **nos ciclos subsequentes**. Se o banco continuar inacessível ou a consistência não puder ser demonstrada, continua bloqueado. A janela de 5 minutos é um mínimo de *backoff*, **não** promessa de disponibilidade.

### Testes e deploy — evidência confirmada

- GitHub Actions **Trading Agent V2 Tests**, run **47622954446**, commit `adf7399`: **completed / success**; link https://github.com/wallissonghost-code/trading-agent/actions/runs/47622954446 . Algumas tentativas intermediárias da implementação tiveram CI **failure** (commits `270316c`, `c2ddd98`, `119f5f6`, `842a2bd`) e foram corrigidas antes da versão final. Não confundir essas falhas antigas com o estado do commit final.
- Render deploy `dep-dcagsn68bjmc7398vgug` do commit `adf7399`: **live**, finalizado em **2026-12-06 07:27:53 UTC** (04:27:53 BRT). Logs mostram `Paper storage selected: supabase`, `Paper storage initialized: supabase` e serviço publicado. Verificação feita via Render.
- Monitor GitHub anterior: run **47598799481**, `success` às 02:32:58 UTC, mas executado antes do deploy final. **Nenhum run posterior do monitor foi confirmado durante esta revisão**; não deduzir que o monitor executa a cada 10 min sem consultar novamente a agenda e os logs.
- Supabase cron `trading-agent-render-health-10m`, job **3**: `cron.job_run_details` registrou `succeeded` às **07:07, 07:17 e 07:27 UTC** em 06/12. Isto comprova que o trabalho SQL agendado executou, **não** confirma HTTP 200 de cada request (verificar `net._http_response` para isso). A verificação mais antiga de 25/11 já havia confirmado HTTP 200 em duas execuções.

### ÚLTIMO MOVIMENTO DE PRODUÇÃO COMPROVADO — 06/12/2026 04h32 BRT

Consulta **somente leitura** diretamente ao Supabase, aproximadamente **07:32:04–07:32:06 UTC**:

- `public.trading_paper_states.updated_at = 2026-12-06 07:30:52.449629+00`;
- `state.updatedAt = 2026-12-06T07:30:52.206Z`;
- `state.lastCandle.BTCUSDT = 1796542199999`, `ETHUSDT = 1796542199999`, `SOLUSDT = 1796542199999`;
- `state.lastError = {}`;
- `state.gapLocks = {"BTCUSDT": true}`;
- `state.trades` continha **65 operações simuladas** (snapshot com histórico limitado pela aplicação; não assumir que representa todas as linhas da tabela de ledger).
- Em `public.trading_paper_decisions`: última decisão `2026-12-06 07:30:52.206+00`; **36 decisões observadas na última hora** envolvendo os **3 símbolos**.

**Conclusão sustentada:** após a publicação de `adf7399` às 07:27:53 UTC, ocorreu pelo menos mais um processamento e gravação PAPER dos três mercados às 07:30:52 UTC. Há evidência concreta de continuidade **naquele instante** e da preservação da trava BTC, mas **não** de uptime perfeito, de 7 dias contínuos, de lucratividade, nem de que o fluxo de recuperação por timeout foi exercitado em produção (foi testado em CI com mocks). Não houve reset de carteira, migração paga, envio de ordens reais ou remoção de `gapLocks` nesta etapa.

### Estado ao entregar para outro chat

**Implementado e verificado:** código da recuperação por reler estado durável, backoff de 5 min, proteção de cursors e `gapLocks`, monitor sanitizado, testes CI aprovados, deploy Render `live` e um ciclo posterior salvo no banco. Este checkpoint **é a última alteração de documentação** nesta conversa. O último commit funcional antes dele foi `adf7399`.

**Pendências reais e próximas ações recomendadas (nesta ordem):**

1. Reler este checkpoint, buscar o **HEAD atual** da branch, consultar Render deploy e GitHub Actions, e comparar com `adf7399`; não assumir que estes IDs continuam sendo os últimos em outro dia.
2. Verificar `GET /health`, `GET /api/paper` e `GET /api/paper-journal` e consultar Supabase `trading_paper_states.updated_at`, `lastCandle`, `lastError`, `gapLocks` e journal. Conferir **novos** candles por símbolo depois de 07:30 UTC e o percentual observado de slots PAPER em 24h e 7d; não fazer backfill retroativo.
3. Auditar agendamentos de GitHub Actions e Supabase Cron, separar sucesso do job SQL de sucesso HTTP, avaliar se há atrasos, hibernação ou falhas de gravação. `/health` HTTP 200 não substitui a observabilidade PAPER.
4. **Revisão de segurança opcional antes de operação mais prolongada:** adicionar telemetria de tentativas de recuperação com dados não sensíveis, testar cenário com estado durável parcial e parada prolongada, proteger contra corrida de múltiplas instâncias, e registrar melhor distinção entre “serviço online”, “runner pronto” e “candle confirmado”. Não enfraquecer a semântica *fail-closed* nem promover estratégias automaticamente.
5. Somente depois de estabilizar a coleta, continuar os estudos dos agentes ALPHA/NOVA/ORION, comparação de desempenho por risco, avaliação de estratégia e melhorias no painel premium mobile com abas. Resultados de backtest/shadow não equivalem a fills reais.
6. A posição BTC em quarentena precisa de investigação administrativa própria; **não desbloquear ou liquidar** sem evidência e procedimento auditável separado.
7. Manter limite de custo **zero no momento**; jamais contratar Render Starter, ativar ordens reais ou criar infraestrutura paga por inferência. Qualquer mudança de custo requer autorização expressa.

### Instrução curta para colar em outro chat

> Continue o projeto **UN1 Trading Agent V2** no GitHub `wallissonghost-code/trading-agent`, branch `trading-agent-v2`. Leia primeiro o arquivo `CONTINUIDADE_PROJETO.md`, sobretudo a seção **25 — Checkpoint de 06/12/2026**, preservando todo o histórico anterior. Último commit funcional verificado: `adf7399` (CI aprovado e Render live). Supabase `ieaqsfotzsnwjqtppgfd` confirmou candle PAPER gravado depois do deploy, em 06/12 às 07:30:52 UTC, nos 3 símbolos; 65 trades simulados salvos, `lastError={}` e `gapLocks.BTCUSDT=true` preservado. Primeiro confira dados atuais e continuidade real do diário/cron; depois evolua os estudos e o painel. Não desbloqueie a posição BTC, não fabrique operações em gaps, não habilite trading real e não gere custos sem autorização.

---

## 26. Segurança de concorrência na recuperação PAPER — 06/12/2026 (etapa seguinte)

**Motivação e evidência:** após verificar o checkpoint 25, a carteira estava com `lastError={}`, `gapLocks.BTCUSDT=true` e o último cursor dos três símbolos em `1796542199999` (snapshot atualizado em 2026-12-06 07:30:52 UTC). O diário `trading_paper_candle_journal` tinha **75 candles por símbolo nas últimas 24h** no instante da consulta (~07:33 UTC), de 288 slots esperados: **~26,04% de cobertura observada**, o que não comprova 24/7 nem identifica a causa de cada lacuna.

**Falha potencial identificada:** em `trading-v2/paper.js`, a recuperação por `persistence.load()` era feita antes do teste de `busy`, permitindo a duas chamadas simultâneas de `runOnce()` tentar reler o estado do banco ou sobrepor uma gravação normal. Isto poderia causar corrida de estados mesmo sem novas ordens reais.

**Correção:**
- Commit `c8f149ac9b279014dc0f434f876e56c097f12130`: o mesmo mutex em memória `busy` agora protege tanto a recuperação após uma falha quanto o processamento de candles. Uma segunda chamada concorrente responde `{skipped:true,reason:'busy'}`, sem executar outro `load()`. O bloco de recuperação usa `finally` para liberar a trava em caso de êxito ou erro. A recuperação continua **fail-closed**, com backoff de 5 minutos, validação de cursor e preservação das travas de lacuna.
- Commit `07340822528caef4bf0827c665e256a690f154e9`: acrescentado teste em `trading-v2/paper.test.js` com `load()` intencionalmente pendente, duas chamadas concorrentes, verificação de leitura única, nenhuma gravação duplicada e posterior retomada dos ciclos.
- GitHub Actions `Trading Agent V2 Tests`: run `47623458174` passou no commit `c8f149a`; run `47623466204` também **completed/success** no commit `0734082`. Testes unitários cobrem concorrência **dentro de um único processo**, não são garantia contra múltiplas instâncias Render ou cenários distribuídos.
- Render: última consulta encontrou o deploy do commit `c8f149a` como `update_in_progress` e o commit `0734082` como `queued`. **Ainda não declarar esta correção publicada em produção** sem conferir o deploy de `0734082` como `live`. Não houve autorização para custos, trading real ou remoção da trava BTC.

**Ponto exato de retomada para outro chat:** primeiro consultar Render e confirmar o deploy `0734082` ativo, depois verificar um candle novo por ativo persistido no Supabase após o deploy e conferir `lastError`, `gapLocks` e report 24h/7d. Auditar se o agendamento do monitor está de fato executando; não confundir `/health` HTTP 200 com o motor PAPER saudável. Caso a recuperação interprocessos seja necessária, projetar controle transacional de exclusão no banco antes de mais instâncias; não pressupor que o mutex local é distribuído. Continuar melhoria de estratégia e painel somente depois de estabilizar a evidência de coleta. Histórico anterior preservado.

---

## 27. Auditoria da continuidade e alerta por diário PAPER — 06/12/2026

**Consulta de produção (~07:35–07:37 UTC):** Render `srv-dc28e4uc6qcc73eq0940` confirmou deploy `dep-dcagvkv3idrs738i903g` **live** em 07:34:38 UTC, contendo a correção de concorrência de `c8f149a` e o teste `0734082`; GitHub Actions dos dois commits concluiu em **success**. A carteira `trading_paper_states` atualizou em **07:35:36.706845 UTC** com último candle `1796542499999` em cada um dos mercados, `lastError={}`, **65 trades no snapshot** e `gapLocks.BTCUSDT=true`. Houve gravação atômica depois do deploy, não apenas resposta de saúde HTTP.

**Auditoria real da lacuna:** o diário tinha **76 candles por mercado nas 24 horas anteriores**, mas a análise de `lag(candle_close_time)` em janela recente encontrou **zero descontinuidades internas** em cada um dos três mercados entre os fechamentos **01:20 e 07:35 UTC** em 06/12 (76 velas consecutivas de 5 minutos). Portanto, a cobertura móvel de **76/288 = 26,39%** não significa perda de ~74% *durante essas seis horas*: inclui 24h anteriores sem a mesma sequência observada. Não inferir causa (hibernação/rede/banco) das ausências anteriores sem correlacionar logs e agendamentos. O diário preserva histórico desde 25/11 e não houve backfill inventado.

**Monitoramento externo confirmado:** `cron.job_run_details` do job Supabase **3** apresentou `succeeded` em **07:07, 07:17 e 07:27 UTC**; `net._http_response` confirmou **HTTP 200**, `timed_out=false`, para estas chamadas e várias anteriores. GitHub Actions também apresentou uma execução `schedule` de monitor, run `47598799481`, **success**, às 02:32:58 UTC. Esses eventos não garantem cobertura futura.

**Próxima melhoria implementada:** commit `28a4509ca3e0373e9fcd42461c22e0965d9c5281` em `.github/workflows/trading-agent-health-monitor.yml`. Além de `GET /health` e `GET /api/paper` com `ready=true`, monitor faz agora `GET /api/paper-journal` **somente leitura** e exige:
- `ok=true`, modo `PAPER_CANDLE_JOURNAL`, fonte `ATOMIC_PAPER_COMMIT_ONLY` e execução real desativada;
- exatamente 3 mercados, BTCUSDT/ETHUSDT/SOLUSDT, sem repetição;
- para cada mercado, `lastPaperCandle` válido, **não mais antigo que 25 minutos**, e sem data futura além de 2 minutos;
- erro de CI se diário estiver ausente, atrasado ou HTTP inválido, com mensagem de investigação sem credenciais ou detalhes de carteira; relatório impresso só com contagem por mercado.

O check de 25 minutos é **limiar operacional de alerta**, não mudança no motor ou regra de trading; não garante uptime nem resolve causa de futuras interrupções. O limite tolera atrasos pontuais e o despertar do Render Free. A expressão `jq` foi validada com um payload de exemplo usando `jq` local, e workflow disparou por `push` (run **47623754762**); **VALIDADO PONTA A PONTA**: GitHub Actions run `47623754762` terminou `completed/success`. Logs às 07:37 UTC confirmaram `/health` HTTP 200, runner PAPER pronto, `journalHealthy=true`, `marketCount=3`, 76 candles por mercado na janela 24h e a mensagem de diário confirmado nos últimos 25 minutos. O GitHub cron ainda é best-effort; um run `push` bem-sucedido não prova todas as execuções agendadas futuras. GitHub cron continua melhor esforço, Supabase cron permanece limitado a `/health`. A única mudança funcional aqui é no workflow, sem reset de saldo, promoção de estratégia, desbloqueio de BTC ou custos.

**Ponto exato para novo chat:** consultar novos runs agendados após o sucesso do run `47623754762` e verificar que candles continuam avançando; caso monitor falhe, inspecionar a causa sem reduzir proteção. Confirmar que os novos candles continuam avançando por `trading_paper_candle_journal`, diferenciar cobertura histórica móvel de descontinuidades internas, e então seguir com observabilidade e estudos dos robôs. Preservar `gapLocks.BTCUSDT=true`, operações reais desligadas e Render Free.

---

## 28. Comparativo operacional PAPER por agente no painel — 06/12/2026

**Objetivo:** evoluir a observabilidade do ALPHA/BTC, NOVA/ETH e ORION/SOL sem comparar dados falsos de lucro e sem inferir uptime a partir de candles shadow. Não foram modificadas regras de trading, limites de risco, contas ou algoritmos de entrada.

**Evidência observada antes da alteração (~07:38 UTC):** `trading_paper_states.updated_at=2026-12-06 07:35:36.706845+00`, três mercados com cursor `1796542499999`, `lastError={}`, trava `gapLocks.BTCUSDT=true`. Diário persistente com **76/288** candles em 24h por símbolo e sequência recente sem lacunas internas já documentada na seção 27. Cobertura móvel de 24h **não** é taxa de disponibilidade da hospedagem; horários faltantes não comprovam downtime sem correlação adicional.

**Alteração feita:**
- Commit `05be448fcdd400d20994f17cb84b5145fbd6edf4` em `trading-v2/index.html`: a seção **Qualidade do teste dos robôs • PAPER** passou a apresentar comparativo operacional por agente com status `PAPER ATIVO`, `PAPER ATIVO • POSIÇÃO PROTEGIDA`, `DIÁRIO ATRASADO` ou `SEM DADOS DO DIÁRIO`. Indicadores exclusivamente observacionais derivados de `GET /api/paper-journal` (RPC atômica Supabase já existente): quantidades `recorded24h/288`, `recorded7d/2016`, percentuais de cobertura por mercado, barra compacta visual de 24h e frescor do último candle confirmado (limiar de 25 minutos). Não há ordem, desbloqueio ou ajuste de banco via frontend.
- Commits `5152dec3ced7fda4e61182f5c0d7d9fc43d147dd` e `c51d8e07c1f376298ed7d3ccbb21844c386787c4` em `trading-v2/ui.test.js`: verificam os campos, labels e a distinção entre persistência PAPER e lucros/uptime. Runs CI `47623879088` (UI), `47623885851` e **`47623899492` (versão final) = completed/success**.
- Render: o commit funcional `05be448` foi confirmado **live** às 07:39:08 UTC no deploy `dep-dcah213bc2fs73egietg`. O deploy posterior `c51d8e0` (somente teste) estava `build_in_progress` na consulta anterior; verificar seu término no próximo chat. Não afirmar deploy final sem consultar.
- Todo o histórico anterior foi mantido. O monitor GitHub por diário PAPER (commit `28a4509`, run `47623754762` success) segue intacto; `paper.js` segue PAPER_ONLY, concorrência protegida e posição BTC em quarentena.

**Próximo ponto de trabalho:** confirmar último deploy `c51d8e0` como `live`; abrir a aba **Painel > Qualidade do teste dos robôs • PAPER** no celular e verificar visualização das três barras e textos em tela estreita. Prosseguir com auditoria de cobertura 24h/7d com registros reais, verificar cron agendado e distinguir intervalos históricos sem candles de interrupções efetivas. Para comparação de **desempenho** (PnL/risco), buscar e validar histórico real de trades simulados em `/api/performance`, não usar `/api/status` (sintético) como fonte. Nenhuma autorização foi concedida para trading real ou upgrade de hospedagem.

---

## 29. Comparação de desempenho PAPER por robô — 06/12/2026

**Pedido:** avançar do diagnóstico de disponibilidade para métricas de lucro/prejuízo e risco dos agentes, **somente com trades PAPER encerrados e persistidos**, sem usar `/api/status` (fonte sintética), sem mudar estratégias, permitir dinheiro real ou contratar serviço pago.

**Alterações:**
- Commit `a2db523b2a3cafe963a4afa202275752e01e2b48` no módulo `trading-v2/performance.js`: amplia `bySymbol` de ALPHA/BTC, NOVA/ETH e ORION/SOL com `grossProfit`, `grossLoss`, `profitFactor`, `averageRealizedPnl`, `maxRealizedDrawdown` e sinalização `riskBasis='closed_paper_trades_only'`, `openPositionsExcluded=true`. Drawdown é calculado no cumulativo realizado cronológico desde zero para cada símbolo; **não** atribui capital da carteira compartilhada aos agentes nem marca perdas flutuantes. Zero trades => métricas amostrais nulas; fator de lucro sem perdas => `null`, não infinito fictício.
- Commit `e6fb25a15233a50960ddbe8354efd31a830c361e` em `trading-v2/performance.test.js`: testes de taxas, perdas, drawdown cronológico, ausência de trades e imutabilidade do ledger. CI **success** no run `47624000088`.
- Commit `cc24ed6666b27d613d9904cb4f843d1e51115553` em `trading-v2/index.html`: seção de desempenho na aba Operações agora apresenta PnL encerrado, número de operações, acerto, fator de lucro, média por operação, perda bruta e drawdown realizado máximo por robô. Aviso explícito: não inclui risco de posições abertas e não implica rentabilidade futura. Mantida UI compacta e informativa em celular.
- Commit `2711ae6f5018918295257242044c21a4add21e8c` em `trading-v2/ui.test.js`: valida que comparativo contém métricas e ressalvas de risco. **CI de versão final run `47624019891` = completed/success**; testes da UI anterior run `47624012876` também passaram.
- Rota `GET /api/performance` **já existia** e continua consumindo `paperStore.listTrades({limit:100})` do Supabase `trading_paper_ledger` em ordem decrescente de execução; o cálculo reorganiza cronologicamente somente a amostra recente de no máximo 100 registros. `partialHistory=true` quando recebe exatamente 100 registros. **Não concluir que 100 eventos significa que todo o ledger foi consultado**. Nenhuma gravação nova foi feita no Supabase.

**Auditoria do ledger real PAPER em produção (~07:41 UTC):** tabela `public.trading_paper_ledger`, carteira `main`, possuía **65 registros totais**, sendo **32 encerramentos SELL** em 3 símbolos. Somente PnL realizado, em unidades USDT simuladas:
- ALPHA/BTCUSDT: **3 fechamentos**, PnL **-80,17**, taxa de acerto **0%**, média por encerramento **-26,72**, perda bruta **80,17**;
- NOVA/ETHUSDT: **13 fechamentos**, PnL **-43,96**, taxa de acerto **38,46%**, média **-3,38**, ganhos brutos **1,76**, perdas brutas **45,72**;
- ORION/SOLUSDT: **16 fechamentos**, PnL **-44,17**, taxa de acerto **12,50%**, média **-2,76**, ganhos brutos **0,76**, perdas brutas **44,93**.
- PnL realizado combinado da amostra: **-168,30 USDT simulados**, sem considerar resultado flutuante de posições abertas, impostos ou equivalência com dinheiro real. São **amostras pequenas e negativas**; não recomendar automaticamente execução real nem “melhor agente” definitivo. A consulta SQL não calculou drawdown por símbolo: esse indicador é obtido na nova `/api/performance`, e seu valor ainda precisa ser verificado após o deploy.

**Publicação:** Render confirmou `a2db523` **live** em 2026-12-06 07:40:41 UTC; no último levantamento o deploy subsequente de `2711ae6` estava em `build_in_progress`. **Antes de afirmar a UI de risco publicada, verificar `2711ae6` live ou deploy posterior que a inclua.**

**Próximos passos para outro chat:** verificar deploy mais recente como live, consumir `/api/performance` e conferir que o painel em celular mostra as métricas da fonte PAPER, inclusive drawdown realizado e suas limitações; verificar atualização do journal e monitor. Ampliar evidências estatísticas antes de propor qualquer refinamento: poucas observações, lacunas históricas e BTC em `gapLocks.BTCUSDT=true`. Preservar PAPER_ONLY, nunca desbloquear BTC, não promover estratégia automaticamente, nenhuma nova cobrança.

---

## 30. Pesquisa de causas de perdas PAPER (stops, alvos e taxas) — 06/12/2026

**Objetivo:** acrescentar diagnóstico observacional de onde vieram os resultados negativos do UN1, sem atribuir causalidade não demonstrada, sem modificar regras de entrada ou risco, sem ordens reais, sem desbloquear BTC em quarentena e sem custos de hospedagem.

**Evidência direta do ledger persistido** (consulta somente leitura ao `public.trading_paper_ledger`, portfolio `main`):
- **65 registros PAPER** no ledger: 32 encerramentos `SELL` (25 com motivo `STOP_LOSS`, 7 com `TAKE_PROFIT`). O conjunto é pequeno e não comprova uma causa única nem valida uma otimização.
- ALPHA/BTCUSDT: 3 `STOP_LOSS`, 0 `TAKE_PROFIT`, PnL dos stops **-80,17 USDT simulados**; taxas explícitas **24,76 USDT** em todos os BUY+SELL registrados do BTC (inclui entrada ainda potencialmente aberta; **não** interpretar como taxa só das 3 saídas).
- NOVA/ETHUSDT: 8 `STOP_LOSS` (PnL **-45,72**), 5 `TAKE_PROFIT` (PnL **+1,76**); taxas explícitas de todos os eventos **10,55 USDT**.
- ORION/SOLUSDT: 14 `STOP_LOSS` (PnL **-44,93**), 2 `TAKE_PROFIT` (PnL **+0,76**); taxas explícitas de todos os eventos **11,11 USDT**.
- O motor `trading-v2/paper.js` usa `fee=0.001` (taxa simulada de **0,1% em cada compra e venda**), stop/target por OHLC, e o `realizedPnl` de cada SELL é calculado já descontando `position.cost` (entrada com taxa) e taxa de saída. **Nunca deduzir as taxas do `realizedPnl` novamente.** As somas de taxas abrangem também quaisquer BUY ainda sem SELL e por isso não servem, sozinhas, para atribuir perda causal a taxas.
- Os resultados negativos estão associados principalmente a encerramentos por stop, mas os dados não separam com segurança qualidade das entradas, regime de mercado, custos, distância do stop, slippage ou presença de gaps. A lógica de seleção permanece inalterada.

**Implementação no GitHub, branch `trading-agent-v2`:**
1. `9b54808f298753ffc2bc0a46fad259967f1124f2`, `trading-v2/performance.js`: nova função pura `diagnosePaperLosses(trades)`, agrupando por símbolo o número de SELL por `STOP_LOSS`, `TAKE_PROFIT` e outros; PnL de cada grupo, percentual de saídas por stop, taxas registradas totais/entrada/saída e `feeCoverageComplete`. Faltas de taxas reportadas como `null`, não 0 inventado. `causalConclusion:'NOT_ESTABLISHED'`, `autoStrategyChanges:false`, sem mutações.
2. `de7faf92410fc6675633570ae9fbc754be984946`, `trading-v2/performance.test.js`: testes de atribuição por motivo, diferenciação de taxas, entrada sem saída, ausência de taxas, imutabilidade do ledger, nenhuma liberação real. CI aprovado.
3. `f7fc392124b9e4d1ae8cfe693f40221d135947fe`, `trading-v2/server.js`: nova rota `GET /api/paper-loss-diagnostics`, **somente leitura**. Fonte: `paperStore.listTrades({limit:100})` do ledger Supabase, com fallback para PAPER local. Marca `partialHistory=true` quando retorna 100 registros, protege contra exceções e não ativa autoestratégias.
4. `7c8fb2eefb0d7cfc2a3c0a354a82a96c8faf7e08`, `trading-v2/index.html`: novo painel recolhível **Por que os robôs estão perdendo? • PAPER**, na aba Operações junto à comparação de desempenho. Exibe por agente stops, alvos, PnL por motivo e taxas explícitas, com ressalvas de causalidade e dupla contagem.
5. `dbea9e9d66542b56212fa31b32fd5431f366c9e2`, `trading-v2/ui.test.js`: teste de campos da UI, aviso de amostra parcial e ausência de alterações na estratégia.
6. GitHub Actions: `9b54808`, `de7faf9`, `f7fc392`, `7c8fb2e` e **`dbea9e9` concluíram com sucesso**, último run `47624257323` (completado/success). Código e interface verificados por CI.
7. Render: o deploy com a API `f7fc392` foi confirmado `live` às **07:43:42 UTC**; o deploy seguinte `dbea9e9` ainda constava `build_in_progress` na última consulta. **Verificar `dbea9e9` live antes de declarar a nova UI publicada**. Nenhum pedido pago autorizado.

**Próximos passos:** confirmar Render live com o código completo; consultar `GET /api/paper-loss-diagnostics` no serviço e conferir valores e presença de 3 símbolos. Validar o layout no celular. Em seguida, pesquisar o comportamento de entrada/stop por candle/regime de mercado **apenas em modo de estudo separado e replicável**, sem alterar os robôs PAPER atuais, evitar viés de sobrevivência/overfitting e não promover automaticamente configurações. Monitorar continuidade dos candles e manter `gapLocks.BTCUSDT=true`.

---

## 31. Pesquisa de pares BUY/SELL (entrada, permanência e custos) — 07/12/2026 ~00h32 BRT

**Ponto inicial:** após o checkpoint 30, a consulta de leitura `public.trading_paper_states` em **2026-12-07 03:30:36 UTC** confirmou último snapshot salvo em **03:25:38 UTC**, cursores novos em BTC/ETH/SOL `1796613899999`, `lastError={}` e `gapLocks.BTCUSDT=true`. Histórico `trading_paper_ledger` mantinha **65 eventos, 32 encerramentos SELL**; ledger mais recente em **02/12**. Portanto, a observação PAPER prosseguiu por candles, mas não houve novos fechamentos para aumentar a amostra. Render estava `live` no checkpoint `8f476c5`.

**Objetivo:** avaliar mecanismo de perdas usando pares completos de compras e vendas do ledger persistido, separando movimento bruto de preço e taxas, sem inventar preços de stop, ATR ou candles históricos ausentes. Nenhuma estratégia operacional, carteira, cron, credencial ou limite de risco foi modificada.

**Alterações realizadas em `trading-agent-v2`:**
1. `e9bd6c7e02ab483a9b5ce77a1a727d4d0af10331` em `trading-v2/performance.js`: função pura `researchPaperRoundTrips(trades)` que ordena BUY/SELL por candle/tempo, faz pareamento por símbolo, exige preços/quantidade/fees/realizedPnl válidos, quantidades iguais, saída posterior à entrada, ausência de BUY duplicada sem identificador e identidade **`(sell.price-buy.price)*quantity - buy.fee - sell.fee ~= realizedPnl`** (tolerância de 0,02 USDT devido ao arredondamento do ledger). Pares ambíguos são excluídos e contabilizados; compras abertas e saídas sem entrada ficam separadas. Retorna por agente número de pares validados, stops, alvos, PnL bruto, taxas dos pares, PnL líquido e tempo médio até stop e alvo. **`stopDistanceFromEntry`, `targetDistanceFromEntry`, `entryVolatilityATR` são `null`**, pois não são campos de fills registrados. Não infere causalidade, não envia ordens nem altera estratégia.
2. `0ff52d2d0114bff89037f14fc6a708511e60bddc`: rejeição adicional de fees ou realizedPnl nulos para impedir conversão implícita de `null` em zero.
3. `d5eb21dffca87cbf1b3a79b811bc8507359c0651` em `trading-v2/performance.test.js`: testes de pareamento desordenado, tempo em posição, taxa descontada uma única vez, ausência de entrada, BUY duplicado/ambíguo, quantidade divergente, fee/PnL faltante e imutabilidade da entrada.
4. `1b195ef8492e6f4f1beeaf1fa9e61561d5a90a58` em `trading-v2/server.js`: `GET /api/paper-entry-research` somente leitura, retornando amostra da `trading_paper_ledger` (máximo de 100 eventos com flag `partialHistory`). Não usa feed sintético, nem reprocessa carteira.
5. `5ae5e84d9d884c411b8187a4590fc9a1e22f8a75` em `trading-v2/index.html`: novo bloco recolhível **Estudo compra → saída • PAPER** dentro da pesquisa de perdas da aba Operações. Exibe por ALPHA/NOVA/ORION: pares validados, preço bruto, taxas, PnL líquido, tempo médio de stops/alvos, eventos não pareados e aviso explícito de stop inicial/ATR ausentes. UI responsiva usa cartões existentes.
6. `cde0dbf789e313e1e49c92f02153f870e8715479` em `trading-v2/ui.test.js`: verifica painel, API, ressalvas e ausência de intervenção.
7. GitHub Actions: runs `47742926116`, `47742951467`, `47742969026`, `47742980989`, `47743011301` e **run final `47743025542` = completed/success**. Último commit funcional/testes `cde0dbf` passou.

**Verificação SQL REAL e independente do ledger:** pareamento de BUY e SELL por ordem temporal, para os 32 encerramentos, retornou **0 divergências** de quantidade ou equivalência entre PnL, movimento do preço e taxas; dados em USDT **simulados**:
- ALPHA/BTC: 3 pares, variação de preço bruta **-60,32**, taxas pareadas **19,85**, PnL líquido **-80,17**; stops atingidos em média após **36,1 min**.
- NOVA/ETH: 13 pares, bruto **-33,40**, taxas **10,55**, líquido **-43,96**; tempo médio até stop **121,4 min**, até alvo **101,0 min**.
- ORION/SOL: 16 pares, bruto **-33,04**, taxas **11,11**, líquido **-44,17**; tempo até stop **138,4 min**, até alvo **380,0 min**.
- Total: **32 pares**, movimento bruto **-126,76**, fees em pares fechados **41,51**, líquido **-168,30**. Essas taxas pareadas são diferentes das taxas sobre **todos** os 65 eventos (46,42) porque incluem somente compras que tiveram SELL correspondente.
- **Interpretação:** o movimento dos preços foi negativo mesmo antes de taxas; taxas ampliaram a perda, não a explicam por completo. Ainda não é possível saber se timing da entrada, distância do stop ou regime de volatilidade foi a causa. Não usar esses resultados para modificar automaticamente estratégias ou rankear como rentabilidade futura.

**Publicação e limitação de validação:** Render confirmou commit da API `1b195ef` como `live` em 2026-12-07 03:32:13 UTC. O deploy `cde0dbf` (que contém UI e testes) estava **build_in_progress** na última consulta. Teste remoto direto da rota pelo navegador automatizado não foi possível (URL não acessível por essa ferramenta); CI aprovou código e HTML, mas ainda **verificar endpoint HTTP/JSON em produção** e deploy final antes de declarar verificação ponta a ponta. Modo PAPER_ONLY e trava BTC preservados.

**Validação final após escrita do checkpoint:** Render deploy `dep-dcb2h9sec2ms73anduv0` do commit `cde0dbf` **live** em **2026-12-07 03:32:39 UTC** (inclui nova UI e API). Verificação end-to-end via `pg_net` no Supabase executou GET somente leitura na rota de produção `https://trading-agent-4d0a.onrender.com/api/paper-entry-research`, request ID **1720**, resposta **HTTP 200**, sem timeout às **03:32:54 UTC**. JSON retornou `ok=true`, `mode=PAPER_ROUND_TRIP_RESEARCH`, `matched BTC=3, ETH=13, SOL=16` — consistentes com a auditoria SQL e com o CI. O deploy apenas documental posterior pode ainda estar em andamento; isso não muda a versão funcional verificada.\n\n**Próximos passos ao retomar noutro chat:** conferir `cde0dbf` ou deploy posterior como `live`, testar `GET /api/paper-entry-research` e aba Operações no celular, rever cobertura e fechamentos novos (data do ledger pode permanecer 02/12). Estudos futuros devem avaliar regime de volatilidade e distância real de stop/target **somente se houver evidências verificáveis de entrada**, sem reconstruir retrospectivamente dados desconhecidos como se tivessem sido usados na época. Se for necessário melhorar instrumentação de entradas futuras, planejar migração segura/telemetria sem mudar semântica de execução. Monitorar coleta e nunca desbloquear BTC em quarentena sem reconciliação auditável.

---

## 32. Telemetria de entradas PAPER futuras — 07/12/2026 (~00h37 BRT)

**Contexto:** o módulo de estudo de compra→saída (seção 31) não podia calcular stop inicial, alvo e ATR para trades antigos sem inventar informação. Nesta etapa passou a **registrar evidências no evento BUY das futuras compras simuladas**, sem modificar a estratégia ou recomputar operações anteriores. Branch correta: `trading-agent-v2`; nada foi feito em `main`.

**Implementação funcional:**
- Commit `e683d0554f5c1efcbefd0c6dfa938c3c5e5ee7ee`, `trading-v2/paper.js`: função pura `buildPaperEntryEvidence(position,signal,candleCloseTime)` e inclusão da propriedade opcional `entryEvidence` no **mesmo objeto BUY já gravado** em `account.trades`. Campos: `version=1`, fonte `RECORDED_AT_PAPER_ENTRY`, estratégia `EMA_RSI_V1`, fechamento do candle de entrada, `initialStop` e `initialTarget` reais da posição simulada, distâncias absolutas e percentuais, ATR14, RSI14, EMA9/EMA21 observados, distância do stop em múltiplos de ATR, cotação de entrada, `feeRate=0.001` e `simulated:true`. Indicadores indisponíveis ficam `null`. Os valores de stop/target são copiados da posição **depois de formada**; a forma de calculá-los, as ordens, a taxa e os limites de risco permanecem literalmente iguais. Não se acrescenta metadata a `SELL` ou `WAIT`; histórico anterior é preservado.
- Commit `3a418399f2eef7751baa19caaa6944ba2d0ec1bc`, `trading-v2/paper.test.js`: verifica evidência exata, percentuais, taxa, preservação da posição e sinal, indicadores não finitos `null`, persistência JSON e compatibilidade com trades legados/trava `gapLocks.BTCUSDT=true`. CI **success**.
- Commit `4f9b9785ec5e8a27e9b8c7e4292fec7c0da4b659`, `trading-v2/performance.js`: a pesquisa `researchPaperRoundTrips` agora aceita exclusivamente `entryEvidence` observada com `source=RECORDED_AT_PAPER_ENTRY`, `version=1`, candle correspondente e stop/alvo/ATR válidos. Para cada agente mostra `entriesWithEvidence`, cobertura de metadados, médias de distâncias de stop e alvo como % do preço de entrada, ATR e múltiplo de stop em ATR. O resultado de pares BUY/SELL e PnL prévio não muda. Para posições antigas, todos esses indicadores permanecem **`null`** (zero porcento de cobertura, se existirem pares). Nenhuma reconstrução retroativa de stops/indicadores.
- Commit `e3ee535d5934d98586229209d2fd7398d1fe12bb`, `trading-v2/performance.test.js`: testes de pesquisa com metadata nova verificada, ausência em legado e candle inconsistente. CI **success**.
- Commit `e4ef16c8bc8b2e1ecc1af3290f564acc7c280f9d`, `trading-v2/index.html`: painel de estudo compra→saída exibe cobertura de evidência e valores reais quando disponíveis, ou "não registrado" quando ausentes.
- Commit `aae2764acae0604cb0e0a572edc0c5c3d9e0f9ef`, `trading-v2/ui.test.js`: ajusta asserções para a interface nova. CI de `e4ef16c` falhou porque o teste anterior exigia o rótulo antigo que foi removido; **run final `47743616820` do commit `aae2764` = completed/success**. Runs anteriores da instrumentação e do estudo também passaram.

**Persistência confirmada sem migração:** inspeção **somente leitura** no Supabase revelou trigger `trg_archive_paper_trades` sobre `public.trading_paper_states`, chamando `trading_private.archive_paper_trades()`. A função extrai `jsonb_array_elements(new.state->'trades')` e arquiva o objeto JSONB **inteiro** em `public.trading_paper_ledger.trade` (`on conflict do nothing`). A gravação do estado é feita pelo RPC atômico existente `trading_commit_paper_candle`. Logo, a nova propriedade `entryEvidence` é transportada pelo mesmo mecanismo já existente, sem alterar tabelas, privilégios, triggers ou arquivos SQL; entradas antigas permanecem intactas.

**Limitações da validação:** o código e os cálculos passaram no CI, mas **não houve nova compra PAPER após esta alteração confirmada nesta conversa**, portanto não se pode alegar ainda que um evento BUY com `entryEvidence` foi realmente arquivado em produção. A validação definitiva exigirá uma nova compra legítima, inspeção read-only do JSON `trading_paper_ledger.trade->'entryEvidence'` e checagem de coerência com `trading_paper_states` sem estimular negociação. Não inserir registro simulado manual, não limpar posição para forçar BUY nem alterar `gapLocks.BTCUSDT=true`.

**Verificação funcional final (07/12 03:37–03:38 UTC):** Render confirmou deploy do commit `aae2764` **live** em **03:37:44 UTC**. Leitura `pg_net` em produção sem credenciais expostas: GET `/api/paper-entry-research` request **1722** respondeu **HTTP 200**, `mode=PAPER_ROUND_TRIP_RESEARCH` e `BTC.entriesWithEvidence=0`; GET `/` request **1723** respondeu **HTTP 200**, página inclui `paperEntryResearchPanel`. A consulta do ledger em 03:37:44 UTC confirmou **0 registros `entryEvidence`**: ainda não ocorreu uma BUY legítima enriquecida desde a mudança. O arquivo documental `5ff60bb` estava com deploy posterior em andamento e não modifica o código funcional.\n\n**Ponto de continuidade:** antes de mais alterações, confirmar que o último deploy do commit `aae2764` (ou posterior) está `live`, verificar `GET /api/paper-entry-research` e o painel no celular. Durante operação normal e somente leitura, observar se aparecem BUY futuras com `entryEvidence`; quando aparecerem, comparar stop/target/ATR do ledger com os dados da posição na abertura sem backfill. Só então aprofundar estudos de regime de mercado e hipótese sobre distância do stop, com amostras suficientes e separação treino/validação. PAPER_ONLY, Render Free, sem custo adicional, sem destravar BTC, sem promoção automática de estratégia.

