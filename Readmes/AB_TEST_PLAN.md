# Roteiro de Testes A/B — chatgpt5-mini vs cloudsonnet4.5

Última atualização: 05/11/2025

Objetivo

- Comparar desempenho prático entre `chatgpt5-mini` (modelo "mini" — baixo custo/baixa latência) e `cloudsonnet4.5` (modelo "maior" — alta capacidade/fidelidade) em termos de: qualidade, latência, custo e confiabilidade.

Resumo do fluxo de testes

1. Preparar um conjunto de amostras representativas (prompts) — um arquivo JSONL com N entradas.
2. Para cada amostra: enviar o mesmo prompt para ambos os modelos, medir latência, estimar tokens/custo, e calcular métricas de qualidade contra uma referência (quando aplicável).
3. Agregar resultados por modelo: média de latência, custo total/por-request, média de métricas de qualidade (similaridade), taxa de alucinação (se aplicável) e distribuição dos tempos.
4. Gerar relatório (CSV/JSON + gráficos) e recomendações de orquestração (quando rotear para o modelo maior).

Amostras (input)

- Formato do arquivo: `samples.jsonl` (uma JSON por linha). Estrutura de cada linha:

```json
{ "id": "001", "prompt": "Explique o que é ACID em bancos de dados.", "reference": "ACID significa Atomicidade, Consistência, Isolamento e Durabilidade..." }
```

- Tipos de amostras a incluir (sugestão):
  - Geração de texto curto (FAQ)
  - Sumarização de parágrafo (200-800 palavras)
  - Resposta técnica (explicações de código)
  - Refatoração de código (entrada: código + solicitação)
  - Perguntas de raciocínio (multi-step)
  - Prompts multimodais (se o provedor / modelo suportar)

Métricas a coletar

- Latência (ms): tempo entre envio da requisição e chegada da resposta completa.
- Tokens estimados: estimativa simples baseada no tamanho do texto (veja seção "Estimativa de tokens").
- Custo estimado: tokens * price_per_token (fornecido por variáveis de ambiente ou config).
- Qualidade (score): métrica de similaridade entre resposta e `reference`. Implementação proposta: distância de Levenshtein normalizada (0..1) e comprimento relativo. Para tarefas de código, também executar testes unitários quando aplicável.
- Taxa de erro/alucinação: quando a resposta contradiz referências conhecidas ou contém fatos inventados (requer validação humana ou heurísticas automáticas).

Estimativa de tokens (heurística)

- Como estimativa rápida, usar: tokens ≈ Math.ceil(characters / 4)
  - Justificativa: depende do tokenizer, mas ~4 caracteres por token é uma aproximação útil.
- Você pode ajustar essa proporção conforme o provedor/tokenizer real.

Configuração do ambiente

- Variáveis de ambiente esperadas (exemplo no `.env`):
  - API_URL: endpoint do provedor (opcional)
  - API_KEY: chave de acesso
  - MODEL_A: nome do modelo A (ex.: chatgpt5-mini)
  - MODEL_B: nome do modelo B (ex.: cloudsonnet4.5)
  - PRICE_PER_1K_TOKENS_A: preço em moeda local por 1000 tokens do modelo A
  - PRICE_PER_1K_TOKENS_B: preço em moeda local por 1000 tokens do modelo B
  - SAMPLES_FILE: caminho para `samples.jsonl`
  - SAMPLE_LIMIT: número máximo de amostras a rodar (X)

Script de execução (resumo)

- `scripts/ab_test.js` (fornecido) fará:
  - Ler `samples.jsonl` até `SAMPLE_LIMIT`
  - Para cada sample: enviar prompt para MODEL_A e MODEL_B (sequencialmente ou em paralelo controlado), medir latência, receber resposta
  - Estimar tokens e custo
  - Calcular score de similaridade (Levenshtein normalizado)
  - Salvar resultados em `results/results_TIMESTAMP.jsonl` e `results/summary_TIMESTAMP.csv`

Como interpretar os resultados

- Comparar média de latência e custo por requisição
- Comparar média e distribuição dos scores de qualidade
- Identificar casos em que um modelo falha claramente (score baixo, alucinações)
- Plotar latência vs qualidade para cada requisição — isto ajuda a decidir limiares de roteamento

Critérios de decisão (exemplo)

- Se `mini` fornecer qualidade >= 0.85 (normalized similarity) e latência < 300ms, use `mini`.
- Se qualidade < 0.7 ou prompt classificado como "complexo" (ver heurística abaixo), rotear para `cloudsonnet4.5`.
- Se `mini` responder rapidamente mas com baixa confiança (heurística: presença de "acho", "não tenho certeza", ou respostas curtas vagas), rotear para maior.

Heurísticas para classificar complexidade (exemplos)

- Prompt contém palavras-chave: "analise", "arquitetura", "explique passo a passo", "refatore", "debug"
- Prompt com mais de 800 tokens estimados (long context)
- Prompt multimodal (imagem + texto)

Orquestração automática (mini → maior)

- Fluxo sugerido:
  1. Receber prompt
  2. Pré-classificar (heurísticas simples): se complexo → rotear direto para `cloudsonnet4.5` (skip mini)
  3. Caso contrário, enviar a `chatgpt5-mini`
  4. Avaliar resposta rápida (post-check): compute `quick_score` (ex.: presença de palavras-chave esperadas, tamanho mínimo, ausência de hesitações)
  5. Se `quick_score` >= threshold_ok, retornar resposta. Senão, enviar o mesmo prompt + rascunho do mini para `cloudsonnet4.5` para refinamento

- Exemplo de parâmetros:
  - threshold_ok = 0.80 (ajustável)
  - timeout_mini = 500ms (se exceder, enviar para maior)
  - custo_max_por_request = R$0.05 (se custo estimado com maior for > limite, pedir confirmação ou reduzir contexto)

Plano de avaliação A/B (passo a passo)

1. Preparar `samples.jsonl` com N=200 (sugestão) amostras variadas.
2. Configurar `.env` com chaves e preços por 1000 tokens.
3. Rodar `node scripts/ab_test.js` com `SAMPLE_LIMIT=200`.
4. Analisar `results/summary_TIMESTAMP.csv` para:
   - latência média, mediana, p95
   - custo total / por request
   - qualidade média e distribuição
5. Selecionar top-20 cases em que modelos divergem (diff grandes) e revisar manualmente.
6. Ajustar thresholds de orquestração com base nas métricas e rodar outra iteração.

Relatórios entregáveis

- `results/results_TIMESTAMP.jsonl` — uma linha por requisição/model com métricas completas.
- `results/summary_TIMESTAMP.csv` — resumo por modelo (agregado).
- `Readmes/AB_TEST_PLAN.md` — este roteiro.

Limitações e observações

- Estimativa de tokens é heurística; para custos reais use o token counter do provedor.
- Métricas automáticas não substituem validação humana para casos críticos.
- Para tarefas de código, preferir executar testes automatizados (unitários) como métrica de qualidade adicional.

Próximos passos

- Rodar teste piloto com 20 amostras para validar pipeline.
- Ajustar heurísticas de token/custo com base nos resultados do provedor.
- Implementar dashboard simples para visualizar resultados (opcional).

---

Se quiser, eu gero agora o `scripts/ab_test.js` com: leitura `samples.jsonl`, chamadas HTTP (fetch) para `API_URL`, medição de latência, estimativa de tokens, cálculo de Levenshtein normalizado e export CSV/JSONL. Indique se prefere chamadas sequenciais ou paralelas (padrão: sequencial, para reduzir risco de throttling).