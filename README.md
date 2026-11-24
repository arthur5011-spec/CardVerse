# CardVerse AI — Construtor Visual & Inteligente de Mapas de Universos

Aplicação web interativa desenvolvida em React, Tailwind CSS e Lucide Icons para construção e exploração de grafos orgânicos de personagens, facções e conexões.

---

## 🚀 Funcionalidades Principais

1. **Estética Cyber Neon / Dark Tech:**
   - Fundo em preto profundo `#09090B` com padrão técnico pontilhado (`radial-gradient`).
   - Fundo especial com **Fios de Energia Roxa**: camada animada fluida em HTML5 Canvas onde pulsos de luz descem em velocidades e opacidades variadas, criando a sensação de um fluxo de dados vivo.
   - Efeito *Glassmorphism* (`#121217` com `backdrop-blur-md`) e bordas sutis neon em todas as cartas e painéis.

2. **Cartas de Personagem (Estilo Jogo / Ficha RPG):**
   - **Retratos Dinâmicos (DiceBear API):** Alternância instantânea entre **"Pixel Art"** (`pixel-art`) e **"Ilustração RPG"** (`adventurer`).
   - Nome, título/papel destacado e facção.
   - Lista visual de até 3 características/atributos-chave com ícones temáticos (ex.: `⚡ Magia Proibida`, `🧠 Estrategista`, `🗡️ Lâmina Dupla`).
   - Resumo descritivo de 1 frase.

3. **Grafo e Linhas de Conexão Curvas (Bézier):**
   - Curvas SVG dinâmicas que acompanham o movimento das cartas em tempo real enquanto são arrastadas.
   - Pílula central indicando o tipo de relação:
     - 🟢 **Aliados** (Verde Esmeralda `#10B981`)
     - 🔴 **Rivais / Inimigos** (Vermelho Neon `#F43F5E`)
     - 🔵 **Mentores / Tutores** (Azul Elétrico `#38BDF8`)
     - 🟣 **Neutras / Outras** (Roxo Neon `#A855F7`)
   - Filtros rápidos na barra superior: `Todos`, `Aliados`, `Rivais`, `Mentores/Outros`.

4. **Interatividade e Edição Completa:**
   - Clicar em um card destaca suas conexões imediatas e esmaece os demais.
   - Painel lateral deslizante à direita para editar nome, título, resumo, características, URL de imagem customizada ou adicionar/remover conexões.
   - Arrastar livre pelo canvas, controles de zoom (+, -, reset) e movimentação fluida do mapa (*pan*).

5. **Prompt Bar Inteligente (100% Funcional sem API Key):**
   - Escreva livremente sobre qualquer personagem (ex: *"Kael, mago sombrio, usa magia proibida, estrategista frio, e é rival de Lyra"*).
   - **Parser Local em JavaScript:** Extrai automaticamente nome, papel, atributos e conexões sem nenhuma chave ou requisição externa.
   - Suporte opcional a **Google Gemini API** via modal discreto de configurações (engrenagem).

---

## 🛠️ Como Executar

```bash
# Instalação das dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Gerar build de produção
npm run build
```
