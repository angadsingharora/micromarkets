import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAppState } from '../AppState';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function formatRemaining(msRemaining: number): string {
  if (msRemaining <= 0) {
    return '0m';
  }
  const totalSeconds = Math.floor(msRemaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, markets } = useAppState();

  const sortedMarkets = [...markets].sort(
    (a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>MicroMarkets</Text>
          <Text style={styles.subtitle}>24-hour micro decisions</Text>
        </View>
        <View style={styles.creditsBadge}>
          <Text style={styles.creditsLabel}>Forecast credits</Text>
          <Text style={styles.creditsValue}>{user.forecastCredits}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.createButton}
        onPress={() => navigation.navigate('Create')}
      >
        <Text style={styles.createButtonText}>Create a new decision</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Decisions</Text>

      {sortedMarkets.map((market) => {
        const now = new Date();
        const expiresAt = new Date(market.expiresAt);
        const msRemaining = expiresAt.getTime() - now.getTime();
        const isExpired = msRemaining <= 0;
        const timeLabel = formatRemaining(msRemaining);
        const userForecast = market.forecasts.find((f) => f.userId === user.id);

        return (
          <TouchableOpacity
            key={market.id}
            style={styles.marketCard}
            onPress={() => navigation.navigate('Market', { marketId: market.id })}
          >
            <Text style={styles.marketQuestion}>{market.question}</Text>
            <Text style={styles.meta}>
              {isExpired ? 'Expired' : `Expires in ${timeLabel}`}
            </Text>
            {userForecast && (
              <Text style={styles.meta}>
                Your forecast: {userForecast.probability}%
              </Text>
            )}
            {market.creatorId === user.id && (
              <Text style={styles.meta}>You created this decision</Text>
            )}
          </TouchableOpacity>
        );
      })}

      {sortedMarkets.length === 0 && (
        <Text style={styles.emptyText}>
          No decisions yet. Create one to start forecasting.
        </Text>
      )}
    </ScrollView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  creditsBadge: {
    backgroundColor: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'flex-end',
  },
  creditsLabel: {
    fontSize: 10,
    color: '#e5e7eb',
  },
  creditsValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  createButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 8,
  },
  marketCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  marketQuestion: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  emptyText: {
    marginTop: 24,
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});


