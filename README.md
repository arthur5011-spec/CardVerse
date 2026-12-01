# CardVerse AI — Mapa de Personagens, Retratos em Canvas & Mestre de RPG

Aplicação web interativa desenvolvida em **React**, **TypeScript**, **Tailwind CSS** e **Vite** para criação visual de universos, mapas de relacionamentos entre personagens e sessões narrativas de RPG com Mestre de Jogo por IA (e motor local completo sem necessidade de API Key).

---

## Funcionalidades Principais

### 1. Gerador Local Ilimitado de Retratos em `<canvas>` (0ms)
- **Zero dependência de APIs externas com rate limit:** retratos estilizados de RPG/Anime sombrio são desenhados localmente em HTML5 `<canvas>` (`CharacterPortraitCanvas`) e convertidos para `dataURL` com cache em memória.
- **Variação determinística por `seed`, gênero, papel, guilda e características:** altera paleta neon, partículas, círculo mágico, formato de rosto, cabelo, olhos brilhantes, roupas/armadura e acessórios.
- **Modo Ilustração RPG vs. Pixel Art Real:**
  - **Ilustração (`adventurer`):** renderização em `400×400` com sombreamento, brilho neon e vinheta de carta colecionável.
  - **Pixel Art (`pixel-art`):** redução para grade real de `48×48` pixels e ampliação com `imageSmoothingEnabled = false`.
  - `realisticSeed` e `pixelSeed` são independentes, preservando a arte de cada modo ao alternar.
- **Upload Próprio e URL Externa Opcional:** na ficha do personagem é possível enviar uma imagem do computador (`FileReader` / Base64) ou colar uma URL externa — com pixelização automática no modo Pixel Art e fallback silencioso para o gerador local caso uma URL falhe.

### 2. Modo "Jogar com a IA" (Mestre de RPG Narrativo)
- **Escolha de Personagem Antes de Iniciar:**
  - **Opção A — Jogar como Você Mesmo:** usa o perfil de protagonista criado ou permite definir nome, estilo/classe e gênero na hora.
  - **Opção B — Escolher um Personagem do Mapa:** assuma qualquer carta do universo enquanto os demais personagens atuam como NPCs (aliados, mentores ou rivais) controlados pelo Mestre.
- **Rolagem Automática de d20 pelo Mestre:** sem botão manual de dado — o jogador descreve sua ação (ou escolhe uma das 3 sugestões contextuais do turno) e o Mestre classifica o teste, aplica bônus das características/guilda, rola o `d20` nos bastidores e exibe o badge do resultado (`Falha Crítica`, `Falha`, `Sucesso Parcial`, `Sucesso` ou `Sucesso Crítico`).
- **Barra de Status e Narrativa em 2ª Pessoa:** exibe retrato, guilda, 3 características principais e marcador de **Energia (`100/100`)** atualizado conforme os resultados dos dados.
- **Motor Local Inteligente + Suporte a Gemini API:** funciona 100% offline com leitura de intenção da ação, histórico anti-repetição, rotação de cenários e reações dos NPCs do mapa, além de aceitar uma chave da **Google Gemini API** com `systemInstruction` dedicada.

### 3. Mapa Interativo de Personagens & Conexões
- **Canvas com Pan e Zoom:** arraste cartas livremente pelo mapa e controle o zoom (`+`, `-`, reset).
- **Conexões Curvas (Bézier SVG):** linhas dinâmicas para **Aliados**, **Rivais/Inimigos**, **Mentores** e **Mesma Guilda**, com filtros rápidos na barra superior.
- **Barra de Prompt Inteligente:** crie personagens e conexões em linguagem natural (ex.: *"Vesper, alquimista cibernética, Guilda do Eclipse, aliada de Kaelen"*) com parser local em JavaScript ou via Gemini API.
- **Tutorial RPG Integrado:** aba retrátil explicando como criar o universo e jogar.

---

## Stack & Estrutura

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Principais módulos:**
  - `src/components/CharacterPortraitCanvas.tsx` & `src/utils/portraitGenerator.ts` — gerador de retratos em `<canvas>` e pixelização `48×48`
  - `src/components/RPGGamemasterDrawer.tsx` & `src/utils/localGameMaster.ts` — sessão narrativa de RPG, rolagem automática de d20 e motor local
  - `src/components/CharacterCard.tsx`, `CharacterDrawer.tsx`, `ConnectionLines.tsx`, `PromptBar.tsx` — mapa interativo, edição de fichas e criação por prompt

---

## Como Executar

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run dev

# Verificar tipagem e gerar build de produção
npm run build
```
