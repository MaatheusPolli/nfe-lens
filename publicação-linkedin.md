# Post para LinkedIn — NFe Lens

> Rascunho pronto para publicar. Ajuste o tom conforme sua voz, preencha os links marcados como `[em breve]` e publique.

---

## Versão 1 — foco em dor real (recomendada)

Quem já trabalhou com fiscal, ERP ou integração de e-commerce no Brasil conhece essa cena: abrir o XML de uma NF-e no editor de texto para achar um valor.

`ICMS00`, `vBC`, `pICMS`, `CSOSN`, `CFOP`... um alfabeto de siglas dentro de uma árvore XML profunda, sem nenhuma ferramenta simples para transformar isso em algo legível.

Foi esse o problema que resolvi construir: o **NFe Lens**.

🔍 O que ele faz:
- Você arrasta um ou vários XMLs de NF-e (modelo 55) ou NFC-e (modelo 65)
- A ferramenta extrai emitente, destinatário, itens, impostos, totais, transporte e cobrança
- Mostra tudo em abas organizadas, com busca por produto
- Exporta para JSON ou CSV com um clique
- **100% no navegador** — nenhum XML sai da sua máquina, não existe backend

Por trás da interface simples, o que mais me interessou foi resolver o problema de domínio:

⚙️ Detalhes técnicos:
- TypeScript com *unions discriminadas* para cada grupo tributário (o compilador impede misturar campos de um ICMS Simples Nacional com os de um ICMS normal)
- Parser que nunca lança exceção — todo erro ou divergência (XML malformado, chave de acesso inválida, totais que não batem) vira um resultado tipado, tratado como dado, não como crash
- Validação de dígito verificador da chave de acesso, conferência automática de totais
- Mitigação ativa contra XXE e contra CSV/Formula Injection — já que o app processa XML de origem desconhecida por definição
- ~90 testes automatizados, cobertura de código monitorada em CI

Foi um exercício completo: modelagem de domínio fiscal, TypeScript avançado, segurança pensada desde o design, e uma UI que qualquer pessoa da área consegue usar sem entender uma linha de XML.

🔗 Código: [em breve]
🧪 Link para testes: [em breve]

Feedback, sugestões e PRs são bem-vindos. 👇

#TypeScript #React #NotaFiscal #NFe #DesenvolvimentoDeSoftware #EngenhariaDeSoftware #OpenSource #Fiscal #WebDev

---

## Versão 2 — mais curta, foco em "antes/depois"

Antes: abrir o XML da NF-e no bloco de notas e procurar `vICMS` na base de código.
Depois: arrastar o arquivo e ver tudo organizado, em segundos, sem sair do navegador.

Construí o **NFe Lens** — um parser + visualizador de NF-e/NFC-e que transforma o XML fiscal em algo que qualquer pessoa consegue ler.

O que tem por trás:
✅ TypeScript com tipagem forte para cada grupo de ICMS/PIS/COFINS/IPI
✅ Nunca lança exceção — erros e avisos viram dados, não crashes
✅ Validação de chave de acesso e conferência de totais
✅ Processamento 100% local (privacidade por padrão)
✅ Proteções contra XXE e injeção de fórmula em CSV
✅ ~90 testes automatizados

🔗 Código: [em breve]
🧪 Link para testes: [em breve]

#TypeScript #React #NFe #SoftwareEngineering

---

## Checklist antes de publicar

- [ ] Substituir `[em breve]` pelo link do repositório no GitHub
- [ ] Publicar o `apps/web` (GitHub Pages, Vercel ou Netlify) e substituir `[em breve]` pelo link de testes
- [ ] Anexar 1-2 screenshots da interface (abas Resumo/Itens funcionando com uma nota de exemplo)
- [ ] Revisar se o repositório está com a [LICENSE](./LICENSE) correta antes de tornar público (todos os direitos reservados — deixe claro no README que não é para reuso, já que o post vai atrair atenção)
- [ ] Escolher horário de maior alcance (manhã de terça a quinta costuma performar melhor no LinkedIn)
