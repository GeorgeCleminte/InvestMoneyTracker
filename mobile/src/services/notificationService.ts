import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { getAuth } from 'firebase/auth';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function setupNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    console.warn('Notification permissions not granted');
    return;
  }

  // Handle notification response
  Notifications.addNotificationResponseReceivedListener((response) => {
    console.log('Notification tapped:', response);
    // Navigate to maturity screen
  });

  // Schedule daily checks for matured investments
  scheduleMaturityChecks();
}

async function scheduleMaturityChecks() {
  try {
    // Schedule notification to check maturity every day
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Investment Reminder',
        body: 'Check your investments for maturity',
      },
      trigger: {
        seconds: 60 * 60 * 24, // Every 24 hours
        repeats: true,
      },
    });
  } catch (error) {
    console.error('Error scheduling notifications:', error);
  }
}

export async function sendMaturityNotification(investmentId: string, amount: number) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💰 Investment Matured!',
      body: `Your investment of RON ${amount.toFixed(2)} has reached maturity. Tap to manage.`,
      data: { investmentId },
    },
    trigger: { seconds: 1 },
  });
}
