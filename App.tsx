import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, SafeAreaView, Text, TextInput, View, } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './styles';

type Country = {
  name: {
    common: string;
  };
  capital?: string[];
  currencies?: {
    [key: string]: {
      name: string;
      symbol: string;
    };
  };
  flags: {
    svg: string;
    png: string;
  };
  region: string;
  population: number;
};

const API_BASE = 'https://restcountries.com/v3.1';

export default function App() {
  const [searchResult, setSearchResult] = useState<Country | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  async function searchCountry(countryName: string) {
    if (!countryName.trim()) {
      setSearchResult(null);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(
        `${API_BASE}/name/${encodeURIComponent(countryName)}?fields=name,capital,currencies,flags,region,population`
      );
      
      if (!response.ok) {
        throw new Error('País não encontrado');
      }
      
      const data: Country[] = await response.json();
      setSearchResult(data[0]);
    } catch (error) {
      console.error('Erro ao buscar país:', error);
      setSearchResult(null);
      setError('País não encontrado. Tente outro nome.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchCountry(query);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const CountryResult = ({ country }: { country: Country }) => {
    const getCapital = () => {
      return country.capital ? country.capital.join(', ') : 'Não informado';
    };

    const getCurrency = () => {
      if (!country.currencies) return 'Não informado';
      const currencies = Object.values(country.currencies);
      return currencies.length > 0 ? 
        `${currencies[0].name} (${currencies[0].symbol || 'N/A'})` : 
        'Não informado';
    };

    const formatPopulation = (population: number) => {
      return new Intl.NumberFormat('pt-BR').format(population);
    };

    return (
      <View style={styles.resultCard}>
        <View style={styles.flagContainer}>
          <Image
            source={{ uri: country.flags.png }}
            style={styles.flagImage}
            resizeMode="contain"
            onError={(error) => console.log('Erro ao carregar bandeira:', error)}
          />
        </View>
        
        <Text style={styles.countryTitle}>{country.name.common}</Text>
        
        <View style={styles.infoContainer}>
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="location" size={16} color="#666" />
              <Text style={styles.infoLabel}>Capital:</Text>
            </View>
            <Text style={styles.infoValue}>{getCapital()}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="card" size={16} color="#666" />
              <Text style={styles.infoLabel}>Moeda:</Text>
            </View>
            <Text style={styles.infoValue}>{getCurrency()}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="globe" size={16} color="#666" />
              <Text style={styles.infoLabel}>Região:</Text>
            </View>
            <Text style={styles.infoValue}>{country.region}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="people" size={16} color="#666" />
              <Text style={styles.infoLabel}>População:</Text>
            </View>
            <Text style={styles.infoValue}>{formatPopulation(country.population)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="earth" size={28} color="#fff" />
          <Text style={styles.title}>Buscador de Países</Text>
        </View>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Digite o nome de um país..."
        value={query}
        onChangeText={setQuery}
        placeholderTextColor="#999"
      />

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Buscando país...</Text>
        </View>
      )}

      {error && !loading && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {searchResult && !loading && !error && (
        <CountryResult country={searchResult} />
      )}

      {!query && !loading && (
        <Text style={styles.emptyText}>
          Digite o nome de um país para buscar informações
        </Text>
      )}
    </SafeAreaView>
  );
}
