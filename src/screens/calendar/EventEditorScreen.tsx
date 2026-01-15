import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  Alert,
  BackHandler,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Screen from '../../app/components/layout/Screen';
import Header from '../../app/components/layout/Header';
import TextField from '../../app/components/form/TextField';
import DateTimeInput from '../../app/components/form/DateTimeInput';
import PrimaryButton from '../../app/components/ui/PrimaryButton';
import { CalendarStackParamList } from '../../app/navigation/MainTabs';
import { EventsService } from '../../domain/services/EventsService';
import { StateTreeRepository } from '../../domain/storage/StateTreeRepository';
import { spacing } from '../../app/theme/spacing';

type NavigationProp = NativeStackNavigationProp<
  CalendarStackParamList,
  'EventEditor'
>;

export default function EventEditorScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<CalendarStackParamList, 'EventEditor'>>();
  const { mode, eventId, initialDay } = route.params;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return true;
    }
    return false;
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        const onBackPress = () => {
          if (navigation.canGoBack()) {
            navigation.goBack();
            return true;
          }
          return false;
        };

        const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
        return () => subscription.remove();
      }
    }, [navigation])
  );

  useEffect(() => {
    if (mode === 'edit' && eventId) {
      (async () => {
        const tree = await StateTreeRepository.getTree();
        const event = tree.events.byId[eventId];
        if (event) {
          setTitle(event.title);
          setDescription(event.description || '');
          setLocation(event.location || '');
          setStartDate(new Date(event.start));
          setEndDate(new Date(event.end));
        }
      })();
    } else if (mode === 'create' && initialDay) {
      const date = new Date(initialDay);
      setStartDate(date);
      const end = new Date(date);
      end.setHours(end.getHours() + 1);
      setEndDate(end);
    }
  }, [mode, eventId, initialDay]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    if (endDate <= startDate) {
      Alert.alert('Error', 'End date must be after start date');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'create') {
        await EventsService.createEvent({
          title: title.trim(),
          start: startDate.toISOString(),
          end: endDate.toISOString(),
          description: description.trim() || undefined,
          location: location.trim() || undefined,
        });
      } else if (eventId) {
        await EventsService.updateEvent(eventId, {
          title: title.trim(),
          start: startDate.toISOString(),
          end: endDate.toISOString(),
          description: description.trim() || undefined,
          location: location.trim() || undefined,
        });
      }
      handleBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleStartDateChange = (date: Date) => {
    setStartDate(date);
    if (endDate <= date) {
      const newEnd = new Date(date);
      newEnd.setHours(newEnd.getHours() + 1);
      setEndDate(newEnd);
    }
  };

  return (
    <Screen>
      <Header
        title={mode === 'create' ? 'NEW EVENT' : 'EDIT EVENT'}
        left={
          <PrimaryButton
            title="CANCEL"
            variant="text"
            onPress={handleBack}
            disabled={loading}
          />
        }
      />
      <ScrollView 
        style={{ flex: 1 }} 
        scrollEnabled={!pickerVisible}
        nestedScrollEnabled={false}
      >
        <View style={{ gap: spacing.base }}>
          <TextField
            label="TITLE"
            value={title}
            onChangeText={setTitle}
            placeholder="Event title"
            autoCapitalize="words"
          />
          <DateTimeInput
            label="START"
            value={startDate}
            onChange={handleStartDateChange}
            mode="datetime"
            onPickerVisibilityChange={setPickerVisible}
          />
          <DateTimeInput
            label="END"
            value={endDate}
            onChange={setEndDate}
            minimumDate={startDate}
            mode="datetime"
            onPickerVisibilityChange={setPickerVisible}
          />
          <TextField
            label="DESCRIPTION"
            value={description}
            onChangeText={setDescription}
            placeholder="Optional description"
            multiline
            numberOfLines={3}
          />
          <TextField
            label="LOCATION"
            value={location}
            onChangeText={setLocation}
            placeholder="Optional location"
          />
        </View>
      </ScrollView>
      <View style={{ paddingTop: spacing.base }}>
        <PrimaryButton
          title={mode === 'create' ? 'CREATE' : 'SAVE'}
          onPress={handleSave}
          loading={loading}
        />
      </View>
    </Screen>
  );
}
