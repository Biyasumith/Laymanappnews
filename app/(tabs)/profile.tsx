import { View, Text, StyleSheet } from 'react-native';
export default function ProfilePlaceholder() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Profile coming soon</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { color: '#999', fontSize: 16 },
});
