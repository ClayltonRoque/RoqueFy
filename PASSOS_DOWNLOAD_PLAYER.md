# Passo a Passo: Download e Reprodução de Músicas/Playlists

## 1. Estrutura de Pastas para Downloads

- **Músicas individuais:**

  - Ao baixar uma música, crie (se não existir) a pasta raiz `Musics/` no armazenamento local.
  - Salve o arquivo da música dentro de `Musics/`.

- **Playlists:**
  - Ao baixar uma playlist, crie (se não existir) a pasta raiz `Playlists/`.
  - Dentro de `Playlists/`, crie uma subpasta com o nome da playlist.
  - Salve cada música da playlist dentro dessa subpasta.

## 2. Verificação de Música Baixada

- Ao acessar a tela `MusicDetail`, verifique se o arquivo da música existe em `Musics/`.
- Se existir, utilize o arquivo local para reprodução.

## 3. Novo Player de Música

- Crie um novo componente de player que:
  - Reproduza arquivos locais.
  - Tenha controles básicos (play, pause, seek, etc).
  - Suporte reprodução em background (mesmo com a tela bloqueada).

## 4. Reprodução em Background

- Utilize uma biblioteca que permita reprodução de áudio em background, como:
  - **React Native Track Player** ([react-native-track-player](https://github.com/DoubleSymmetry/react-native-track-player))
- Configure o player para continuar tocando mesmo com a tela bloqueada.

## 5. Integração com o App

- Adapte a lógica de download para salvar os arquivos nas pastas corretas.
- Atualize a tela `MusicDetail` para buscar e tocar arquivos locais.
- Implemente o novo player e integre-o ao fluxo do app.
