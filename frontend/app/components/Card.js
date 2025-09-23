import { View } from 'react-native';

function Card({ children, className = '', variant = 'default' }) {
  const baseClasses = 'bg-surface rounded-lg p-lg mb-lg items-center';

  const variantClasses = {
    default: 'max-w-96 w-full',
    compact: '',
    full: 'w-full'
  };

  const cardClasses = `${baseClasses} ${variantClasses[variant]} ${className}`;

  return (
    <View className={cardClasses} style={{ shadowColor: 'rgba(0,0,0,0.75)', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.75, shadowRadius: 5, elevation: 5 }}>
      {children}
    </View>
  );
}

export default Card;