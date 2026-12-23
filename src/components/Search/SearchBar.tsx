import Feather from "@expo/vector-icons/Feather";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

interface SearchBarProps {
  onSearch: (query: string) => void;
  onQueryChange?: (query: string) => void;
  loading?: boolean;
}

export default function SearchBar({
  onSearch,
  onQueryChange,
  loading = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);
  const requestId = useRef(0);
  const submittedQuery = useRef("");

  useEffect(() => {
    const normalizedQuery = query.trim();
    const currentRequestId = ++requestId.current;

    if (!normalizedQuery) {
      setSuggestions([]);
      setSuggestionsError(null);
      setLoadingSuggestions(false);
      setSuggestionsVisible(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoadingSuggestions(true);
      setSuggestionsError(null);
      try {
        const url = new URL("https://suggestqueries.google.com/complete/search");
        url.searchParams.set("client", "firefox");
        url.searchParams.set("ds", "yt");
        url.searchParams.set("q", normalizedQuery);

        const response = await fetch(url.toString(), { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Sugestões indisponíveis (${response.status}).`);
        }

        const payload: unknown = await response.json();
        const candidates =
          Array.isArray(payload) && Array.isArray(payload[1])
            ? payload[1].filter((value): value is string => typeof value === "string")
            : [];
        if (requestId.current !== currentRequestId) return;

        setSuggestions(candidates.slice(0, 5));
        setSuggestionsVisible(normalizedQuery !== submittedQuery.current);
      } catch (error) {
        if (controller.signal.aborted || requestId.current !== currentRequestId) return;
        setSuggestions([]);
        setSuggestionsVisible(false);
        setSuggestionsError(
          error instanceof Error ? error.message : "Não foi possível carregar sugestões."
        );
      } finally {
        if (requestId.current === currentRequestId) setLoadingSuggestions(false);
      }
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  function submitSearch(value = query) {
    const normalizedQuery = value.trim();
    if (!normalizedQuery || loading) return;
    submittedQuery.current = normalizedQuery;
    setQuery(normalizedQuery);
    setSuggestionsVisible(false);
    onSearch(normalizedQuery);
  }

  return (
    <View className="z-10 w-full">
      <View className="mb-3 flex-row items-center rounded-xl border border-[#3c3c4c] bg-[#22223b] px-3">
        <Feather name="search" size={20} color="#b3b3d1" />
        <TextInput
          accessibilityLabel="Buscar vídeos"
          className="h-12 flex-1 px-3 text-base text-white"
          placeholder="Buscar músicas..."
          placeholderTextColor="#8E8E93"
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            onQueryChange?.(value);
          }}
          onSubmitEditing={() => submitSearch()}
          onFocus={() => {
            if (suggestions.length) setSuggestionsVisible(true);
          }}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {query.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpar busca"
            onPress={() => {
              setQuery("");
              onQueryChange?.("");
            }}
            hitSlop={8}
          >
            <Feather name="x" size={18} color="#b3b3d1" />
          </Pressable>
        ) : null}
        {loading || loadingSuggestions ? (
          <ActivityIndicator size="small" color="#C116C8" />
        ) : null}
      </View>

      {suggestionsError ? (
        <Text className="mb-3 text-sm text-amber-300">{suggestionsError}</Text>
      ) : null}

      {suggestionsVisible && suggestions.length > 0 ? (
        <View className="mb-4 overflow-hidden rounded-xl border border-[#3c3c4c] bg-[#22223b]">
          {suggestions.map((suggestion, index) => (
            <Pressable
              accessibilityRole="button"
              key={`${suggestion}-${index}`}
              onPress={() => submitSearch(suggestion)}
              className={`px-3 py-3 ${
                index < suggestions.length - 1 ? "border-b border-[#3c3c4c]" : ""
              }`}
            >
              <Text className="text-sm text-white">{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
