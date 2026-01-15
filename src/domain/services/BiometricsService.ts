import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';

let preventAutoLoginThisSession = false;

export interface BiometricsAvailability {
  available: boolean;
  biometryType: string | null;
}

export class BiometricsService {
  private static rnBiometrics = new ReactNativeBiometrics({ allowDeviceCredentials: false });

  static setPreventAutoLoginThisSession(value: boolean): void {
    preventAutoLoginThisSession = value;
  }

  static getPreventAutoLoginThisSession(): boolean {
    return preventAutoLoginThisSession;
  }

  static async isAvailable(): Promise<BiometricsAvailability> {
    try {
      const result = await this.rnBiometrics.isSensorAvailable();
      return {
        available: result.available,
        biometryType: result.biometryType || null,
      };
    } catch {
      return {
        available: false,
        biometryType: null,
      };
    }
  }

  static async prompt(promptMessage: string): Promise<boolean> {
    try {
      const { success } = await this.rnBiometrics.simplePrompt({ promptMessage });
      return success;
    } catch {
      return false;
    }
  }

  static getBiometryLabel(biometryType: string | null): string {
    if (biometryType === BiometryTypes.FaceID) {
      return 'Face ID';
    }
    if (biometryType === BiometryTypes.TouchID) {
      return 'Touch ID';
    }
    return 'Biometrics';
  }
}
