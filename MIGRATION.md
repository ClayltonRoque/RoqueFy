# 🚀 Migração para Folder-Based Routing

## 📋 Resumo da Migração

O projeto foi migrado de uma **arquitetura stack-based** para uma **arquitetura folder-based** usando **expo-router**, aproveitando a dependência já instalada no projeto.

---

## 🔄 Antes vs Depois

### ❌ Arquitetura Antiga (Stack-Based)

```
app/
├── app.tsx (Root entry point)
├── components/
├── navigation/
│   ├── TabNavigator.tsx
│   ├── HomeStack.tsx
│   └── PlaylistStack.tsx
└── screens/
    ├── Home.tsx
    ├── SearchScreen.tsx
    ├── PlaylistsScreen.tsx
    ├── PlaylistDetail.tsx
    └── MusicDetail.tsx
```

**Problemas:**
- Navegação manual com tipos complexos
- Duplicação de rotas (MusicDetail em múltiplos stacks)
- Sem aproveitamento do `expo-router` instalado
- Lógica de navegação espalhada em vários arquivos

### ✅ Arquitetura Nova (Folder-Based)

```
app/
├── _layout.tsx          👈 Root layout com tabs
├── index.tsx            👈 Home Screen
├── search.tsx           👈 Search Screen
├── playlists/
│   ├── _layout.tsx      👈 Playlists sub-navigator
│   ├── index.tsx        👈 Playlists List
│   └── [id].tsx         👈 Playlist Detail
├── music/
│   └── [id].tsx         👈 Music Detail (rota dinâmica)
└── components/
```

**Benefícios:**
- ✅ Roteamento implícito baseado em estrutura de pastas
- ✅ Rotas dinâmicas com `[id]` auto-funcionando
- ✅ Eliminação de duplicação
- ✅ Navegação mais simples com `useRouter()` e `useLocalSearchParams()`
- ✅ Melhor code splitting automático

---

## 📝 Arquivos Criados

### 1. **`app/_layout.tsx`** - Root Layout
Substitui `app/app.tsx` + `TabNavigator.tsx`
- Configura tabs na raiz
- PlayerProvider context
- GestureHandlerRootView
- Mini Player compartilhado

### 2. **`app/index.tsx`** - Home Screen
Adaptado de `screens/Home.tsx`
- Agora usa `useRouter()` em vez de `useNavigation()`
- Rotas dinâmicas para música com `router.push()`

### 3. **`app/search.tsx`** - Search Screen
Adaptado de `screens/SearchScreen.tsx`
- Busca no YouTube
- Salva músicas em AsyncStorage
- Navega para detalhe com `router.push()`

### 4. **`app/playlists/_layout.tsx`** - Playlists Navigator
Novo arquivo que funciona como navegador para a tab de playlists
- Stack interno para playlists

### 5. **`app/playlists/index.tsx`** - Playlists List
Adaptado de `screens/PlaylistsScreen.tsx`
- Lista de playlists
- Adicionar novas playlists
- Navega para detalhe com `router.push()`

### 6. **`app/playlists/[id].tsx`** - Playlist Detail
Adaptado de `screens/PlaylistDetail.tsx`
- Parâmetros dinâmicos via `useLocalSearchParams()`
- Detalhe de uma playlist
- Adicionar músicas

### 7. **`app/music/[id].tsx`** - Music Detail
Adaptado de `screens/MusicDetail.tsx`
- Rota dinâmica para músicas
- Player YouTube incorporado
- Letras multilíngues
- Download de áudio

---

## 🔗 Mudanças de Importação

### De:
```typescript
import { useNavigation } from "@react-navigation/native";
const navigation = useNavigation<NativeStackNavigationProp<...>>();
navigation.navigate("MusicDetail", { ... });
```

### Para:
```typescript
import { useRouter } from "expo-router";
const router = useRouter();
router.push({
  pathname: "/music/[id]",
  params: { id, title, link, ... }
});
```

---

## 📍 Como Funciona o Roteamento

| Rota | Arquivo | Tipo |
|------|---------|------|
| `/` | `index.tsx` | Home Screen |
| `/search` | `search.tsx` | Search Screen |
| `/playlists` | `playlists/index.tsx` | Playlists List |
| `/playlists/:id` | `playlists/[id].tsx` | Playlist Detail |
| `/music/:id` | `music/[id].tsx` | Music Detail |

Exemplo de navegação:
```typescript
// Home → Detalhe de Música
router.push({
  pathname: "/music/[id]",
  params: { id: "abc123", title: "Song", link: "...", author: "..." }
});

// Search → Playlists
router.push({
  pathname: "/playlists/xyz789",
  params: { title: "My Playlist" }
});
```

---

## ⚙️ Arquivo app.config.js

**Não precisa de mudanças!** O `expo-router` já está configurado como entry point:

```json
{
  "main": "expo-router/entry"
}
```

---

## 🧪 Testando a Navegação

1. **Home Screen**: Abre primeira tab automaticamente
2. **Adicionar Música**: Clica em `+` → vai para detalhe
3. **Search**: Tab do meio → busca YouTube
4. **Playlists**: Tab direita → lista de playlists
5. **Detalhe de Playlist**: Clica em playlist → [id].tsx
6. **Detalhe de Música**: Música qualquer → music/[id].tsx

---

## 📦 Arquivos Antigos para Remover (Opcionalmente)

Após confirmar que tudo funciona:
- `app/app.tsx` ❌
- `app/navigation/TabNavigator.tsx` ❌
- `app/navigation/HomeStack.tsx` ❌
- `app/navigation/PlaylistStack.tsx` ❌
- `app/screens/Home.tsx` ❌
- `app/screens/SearchScreen.tsx` ❌
- `app/screens/PlaylistsScreen.tsx` ❌
- `app/screens/PlaylistDetail.tsx` ❌
- `app/screens/MusicDetail.tsx` ❌

---

## 🎯 Próximos Passos

1. ✅ Testar navegação completa
2. ✅ Validar que todas as funcionalidades funcionam
3. ✅ Testar Android/iOS
4. ⏭️ Remover arquivos antigos (opcionalmente)
5. ⏭️ Deploy da aplicação atualizada

---

## 💡 Benefícios da Nova Arquitetura

| Aspecto | Antes | Depois |
|--------|-------|--------|
| Estrutura | 9 arquivos de navegação | 7 arquivos (estrutura implícita) |
| Tipo de Rotas | Manuais, com tipos | Automáticas, arquivo-driven |
| Code Splitting | Manual | Automático |
| Deep Linking | Complexo | Nativo |
| Hot Reload | Parcial | Completo |
| Manutenibilidade | Baixa | Alta |

---

## 📚 Documentação

- [Expo Router Docs](https://docs.expo.dev/routing/introduction/)
- [Dynamic Routes](https://docs.expo.dev/routing/dynamic-routes/)
- [Navigation](https://docs.expo.dev/routing/navigating-between-pages/)

