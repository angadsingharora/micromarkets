import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAppState } from '../AppState';

type Props = NativeStackScreenProps<RootStackParamList, 'Market'>;

function formatCountdown(msRemaining: number): string {
  if (msRemaining <= 0) {
    return '00:00:00';
  }
  const totalSeconds = Math.floor(msRemaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

const MarketScreen: React.FC<Props> = ({ route }) => {
  const { marketId } = route.params;
  const { markets, user, submitForecast } = useAppState();
  const [sliderValue, setSliderValue] = useState<number>(50);
  const [now, setNow] = useState<Date>(new Date());

  const market = useMemo(
    () => markets.find((m) => m.id === marketId),
    [markets, marketId]
  );

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!market) return;
    const existing = market.forecasts.find((f) => f.userId === user.id);
    if (existing) {
      setSliderValue(existing.probability);
    }
  }, [market, user.id]);

  if (!market) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Decision not found.</Text>
      </View>
    );
  }

  const expiresAt = new Date(market.expiresAt);
  const msRemaining = expiresAt.getTime() - now.getTime();
  const isExpired = msRemaining <= 0;
  const countdownLabel = formatCountdown(msRemaining);
  const userForecast = market.forecasts.find((f) => f.userId === user.id);
  const hasForecasted = !!userForecast;
  const canForecast = !isExpired && !hasForecasted;

  const handleSubmit = () => {
    if (!canForecast) return;
    submitForecast(market.id, sliderValue);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.question}>{market.question}</Text>

        <View style={styles.countdownRow}>
          <Text style={styles.countdownLabel}>Time remaining</Text>
          <Text style={styles.countdownValue}>
            {isExpired ? 'Expired' : countdownLabel}
          </Text>
        </View>

        <View style={styles.sliderHeader}>
          <Text style={styles.sliderLabel}>Your forecast</Text>
          <Text style={styles.sliderValue}>{Math.round(sliderValue)}%</Text>
        </View>

        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={100}
          step={1}
          minimumTrackTintColor="#2563eb"
          maximumTrackTintColor="#d1d5db"
          thumbTintColor="#2563eb"
          value={sliderValue}
          disabled={!canForecast}
          onValueChange={setSliderValue}
        />

        {hasForecasted && (
          <Text style={styles.infoText}>
            You already forecasted {userForecast?.probability}% on this decision.
          </Text>
        )}

        {isExpired && (
          <Text style={styles.infoText}>
            This decision has expired. New forecasts are closed.
          </Text>
        )}

        <View style={styles.buttonWrapper}>
          <Button
            title={hasForecasted ? 'Forecast saved' : 'Submit forecast'}
            onPress={handleSubmit}
            disabled={!canForecast}
            color="#2563eb"
          />
        </View>
      </View>
    </View>
  );
};

export default MarketScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  question: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  countdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  countdownLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  countdownValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sliderLabel: {
    fontSize: 13,
    color: '#4b5563',
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  slider: {
    width: '100%',
    height: 40,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  buttonWrapper: {
    marginTop: 16,
  },
  errorText: {
    marginTop: 32,
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 14,
  },
});


