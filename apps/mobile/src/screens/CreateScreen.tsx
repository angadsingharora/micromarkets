import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Button,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAppState } from '../AppState';

type Props = NativeStackScreenProps<RootStackParamList, 'Create'>;

const CREATE_COST = 5;

const CreateScreen: React.FC<Props> = ({ navigation }) => {
  const { user, createDecision } = useAppState();
  const [question, setQuestion] = useState('');

  const handleSubmit = () => {
    const trimmed = question.trim();
    if (!trimmed) {
      Alert.alert('Add a short description', 'Describe the situation you want to track.');
      return;
    }

    if (user.forecastCredits < CREATE_COST) {
      Alert.alert(
        'Not enough forecast credits',
        `You need at least ${CREATE_COST} forecast credits to create a new decision.`
      );
      return;
    }

    createDecision(trimmed);
    setQuestion('');
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create a 24-hour decision</Text>
        <Text style={styles.description}>
          Describe something that will be clearly true or false in the next 24 hours.
        </Text>

        <Text style={styles.label}>Situation</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: Will I finish my draft by tomorrow evening?"
          placeholderTextColor="#9ca3af"
          value={question}
          onChangeText={setQuestion}
          multiline
        />

        <View style={styles.creditsRow}>
          <Text style={styles.creditsText}>
            Creating a decision costs {CREATE_COST} forecast credits.
          </Text>
          <Text style={styles.creditsText}>
            You have {user.forecastCredits}.
          </Text>
        </View>

        <View style={styles.buttonWrapper}>
          <Button title="Create decision" onPress={handleSubmit} color="#2563eb" />
        </View>
      </View>
    </View>
  );
};

export default CreateScreen;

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
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4b5563',
    marginBottom: 4,
  },
  input: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  creditsRow: {
    marginTop: 4,
    marginBottom: 16,
  },
  creditsText: {
    fontSize: 12,
    color: '#6b7280',
  },
  buttonWrapper: {
    marginTop: 8,
  },
});


