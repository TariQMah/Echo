// src/components/RadioAccessGate.tsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface RadioAccessGateProps {
  children: React.ReactNode;
}

export default function RadioAccessGate({ children }: RadioAccessGateProps) {
  const [isGranted, setIsGranted] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const requestPermissions = useCallback(async () => {
    setIsChecking(true);

    if (Platform.OS === 'android') {
      try {
        const apiLevel =
          typeof Platform.Version === 'number'
            ? Platform.Version
            : parseInt(String(Platform.Version), 10);
        const isApi31OrHigher = apiLevel >= 31;

        if (isApi31OrHigher) {
          const hasScan = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN
          );
          const hasConnect = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT
          );
          const hasAdvertise = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE
          );
          if (hasScan && hasConnect && hasAdvertise) {
            setIsGranted(true);
            setIsChecking(false);
            return;
          }

          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);

          const allGranted =
            granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
              PermissionsAndroid.RESULTS.GRANTED &&
            granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
              PermissionsAndroid.RESULTS.GRANTED &&
            granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE] ===
              PermissionsAndroid.RESULTS.GRANTED;

          if (allGranted) {
            setIsGranted(true);
          } else {
            console.warn('Android: Bluetooth permissions denied');
          }
        } else {
          const hasLocation = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          if (hasLocation) {
            setIsGranted(true);
            setIsChecking(false);
            return;
          }

          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          ]);

          const allGranted =
            granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] ===
              PermissionsAndroid.RESULTS.GRANTED ||
            granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] ===
              PermissionsAndroid.RESULTS.GRANTED;

          if (allGranted) {
            setIsGranted(true);
          } else {
            console.warn('Android: Location permission denied');
          }
        }
      } catch (err) {
        console.warn('Android Permission Error:', err);
        setIsGranted(true);
      } finally {
        setIsChecking(false);
      }
    } else {
      setIsGranted(true);
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    requestPermissions();
  }, [requestPermissions]);

  if (!isGranted) {
    return (
      <View style={styles.container}>
        {isChecking ? (
          <>
            <ActivityIndicator size="large" color="#7C3AED" />
            <Text style={styles.infoText}>
              Requesting Bluetooth Permissions to connect off-grid...
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.infoText}>
              Bluetooth and Location permissions are needed for off-grid mesh chat.
            </Text>

            {/* Button to ask for permissions again if the user accidentally denied them */}
            <TouchableOpacity style={styles.retryButton} onPress={requestPermissions}>
              <Text style={styles.retryButtonText}>Allow Permissions</Text>
            </TouchableOpacity>

            {/* Bypass button for testing UI in Expo Go without blocking */}
            <TouchableOpacity
              style={styles.skipButton}
              onPress={() => setIsGranted(true)}
            >
              <Text style={styles.skipButtonText}>Continue for testing</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#0B0C10',
  },
  infoText: {
    marginTop: 14,
    fontSize: 15,
    color: '#E4E4E7',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 18,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  skipButton: {
    marginTop: 12,
    padding: 8,
  },
  skipButtonText: {
    color: '#A1A1AA',
    fontSize: 13,
  },
});
