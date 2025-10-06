import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCurrentLocation, getDeviceInfo } from '@/lib/locationUtils';
import { apiRequest } from '@/lib/queryClient';

export function useLocationTracking() {
  const { data: user } = useQuery({
    queryKey: ['/api/auth/user'],
  });

  useEffect(() => {
    if (!user) return;

    const captureLoginLocation = async () => {
      try {
        const device = getDeviceInfo();
        
        let location = null;
        try {
          location = await getCurrentLocation();
        } catch (error) {
          console.log('Location access denied or unavailable:', error);
        }

        await fetch('/api/login-history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            latitude: location?.latitude,
            longitude: location?.longitude,
            deviceInfo: device,
          }),
        });

        console.log('Login location captured successfully');
      } catch (error) {
        console.error('Failed to capture login location:', error);
      }
    };

    const hasCapture = sessionStorage.getItem('loginLocationCaptured');
    if (!hasCapture) {
      captureLoginLocation();
      sessionStorage.setItem('loginLocationCaptured', 'true');
    }
  }, [user]);
}

export function useLocationData() {
  const getLocationAndDevice = async () => {
    const device = getDeviceInfo();
    
    try {
      const location = await getCurrentLocation();
      return {
        latitude: location.latitude,
        longitude: location.longitude,
        deviceInfo: device,
      };
    } catch (error) {
      console.log('Location access denied, using device info only');
      return {
        latitude: null,
        longitude: null,
        deviceInfo: device,
      };
    }
  };

  return { getLocationAndDevice };
}
