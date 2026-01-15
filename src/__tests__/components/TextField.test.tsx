import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import TextField from '../../app/components/form/TextField';

describe('TextField', () => {
  it('should render label', () => {
    render(<TextField label="Test Label" value="" onChangeText={() => {}} />);
    expect(screen.getByText('TEST LABEL')).toBeTruthy();
  });

  it('should render input value', () => {
    render(<TextField label="Test" value="Test Value" onChangeText={() => {}} />);
    expect(screen.getByDisplayValue('Test Value')).toBeTruthy();
  });

  it('should call onChangeText when text changes', () => {
    const onChangeText = jest.fn();
    render(<TextField label="Test" value="" onChangeText={onChangeText} />);
    const input = screen.getByDisplayValue('');
    fireEvent.changeText(input, 'New Value');
    expect(onChangeText).toHaveBeenCalledWith('New Value');
  });

  it('should show error message when provided', () => {
    render(<TextField label="Test" value="" onChangeText={() => {}} error="Error message" />);
    expect(screen.getByText('Error message')).toBeTruthy();
  });

  it('should not show error message when not provided', () => {
    render(<TextField label="Test" value="" onChangeText={() => {}} />);
    expect(screen.queryByText('Error message')).toBeNull();
  });
});
